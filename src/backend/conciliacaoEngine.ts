// src/backend/conciliacaoEngine.ts

import { ItemConciliacao, SituacaoConciliacao } from '../types';

export interface ResultadoConciliacaoItem {
  itemId: string;
  clienteNome: string;
  codigoContrato: string;
  valorCalculado: number;
  valorEsperado: number;
  valorEmitidoTotal: number;
  diferenca: number;
  situacao: SituacaoConciliacao;
  alertas: string[];
}

export interface ResumoConciliacaoEmMassa {
  competencia: string;
  totalItensProcessados: number;
  totalConciliado: number;
  totalDivergencias: number;
  totalPendentes: number;
  totalTratados: number;
  valorTotalPrevisto: number;
  valorTotalEmitido: number;
  resultados: ResultadoConciliacaoItem[];
  dataExecucao: string;
}

/**
 * Motor de Conciliação Financeira para os Itens de Faturamento e Conciliação.
 */
export class ConciliacaoEngine {
  /**
   * Reconcilia um único item de conciliação comparando valor previsto x emitido.
   */
  public reconciliarItem(item: ItemConciliacao): ResultadoConciliacaoItem {
    const alertas: string[] = [];

    // Valor calculado base + movimentações
    const valorCalculado = item.valorContratualBase + item.movimentacoesAjustes;
    const valorEsperado = item.valorPrevistoAjustado;
    const valorEmitidoTotal = item.valorBrutoEmitidoTotal;
    const diferenca = Math.abs(valorEsperado - valorEmitidoTotal);

    let situacao: SituacaoConciliacao = item.situacao;

    // Regra 1: Validação de consistência do Previsto Ajustado
    if (Math.abs(valorCalculado - valorEsperado) > 0.01) {
      alertas.push(
        `Aviso de composição: Soma da Base (R$ ${item.valorContratualBase.toFixed(2)}) + Movimentações (R$ ${item.movimentacoesAjustes.toFixed(2)}) difere do Previsto Ajustado.`
      );
    }

    // Regra 2: Conciliação entre Previsto Ajustado e Valor Emitido Total
    if (valorEmitidoTotal === 0) {
      situacao = 'Pendente de emissão';
      alertas.push('Item sem nota fiscal vinculada/emitida na competência.');
    } else if (diferenca > 0.01) {
      if (item.situacao !== 'Tratado') {
        situacao = 'Divergente';
      }
      alertas.push(
        `Divergência de valores: Previsto (R$ ${valorEsperado.toFixed(2)}) x Emitido (R$ ${valorEmitidoTotal.toFixed(2)}). Diferença de R$ ${diferenca.toFixed(2)}.`
      );
    } else if (diferenca <= 0.01) {
      if (item.situacao !== 'Tratado') {
        situacao = 'Conciliado';
      }
    }

    // Regra 3: Se houver motivo de divergência cadastrado
    if (item.motivoDivergencia && item.motivoDivergencia !== 'Nenhum') {
      alertas.push(`Motivo de divergência informado: ${item.motivoDivergencia}.`);
    }

    return {
      itemId: item.id,
      clienteNome: item.clienteNome,
      codigoContrato: item.codigoContrato,
      valorCalculado,
      valorEsperado,
      valorEmitidoTotal,
      diferenca,
      situacao,
      alertas
    };
  }

  /**
   * Executa conciliação em lote para todos os itens fornecidos.
   */
  public executarConciliacaoEmMassa(
    itens: ItemConciliacao[],
    competencia: string
  ): ResumoConciliacaoEmMassa {
    const resultados = itens.map(item => this.reconciliarItem(item));

    let totalConciliado = 0;
    let totalDivergencias = 0;
    let totalPendentes = 0;
    let totalTratados = 0;
    let valorTotalPrevisto = 0;
    let valorTotalEmitido = 0;

    resultados.forEach(res => {
      valorTotalPrevisto += res.valorEsperado;
      valorTotalEmitido += res.valorEmitidoTotal;

      if (res.situacao === 'Conciliado') totalConciliado++;
      else if (res.situacao === 'Divergente') totalDivergencias++;
      else if (res.situacao === 'Pendente de emissão') totalPendentes++;
      else if (res.situacao === 'Tratado') totalTratados++;
    });

    return {
      competencia,
      totalItensProcessados: itens.length,
      totalConciliado,
      totalDivergencias,
      totalPendentes,
      totalTratados,
      valorTotalPrevisto,
      valorTotalEmitido,
      resultados,
      dataExecucao: new Date().toISOString()
    };
  }
}

export const conciliacaoEngine = new ConciliacaoEngine();
