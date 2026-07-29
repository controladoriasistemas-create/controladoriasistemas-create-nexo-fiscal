// src/integrations/adapters/mockAdapters.ts

import { INITIAL_CONCILIACAO_ITEMS } from '../../data/mockConciliacao';
import {
  INITIAL_NOTAS_FISCAIS,
  MOCK_CONTRATOS,
  MOCK_CLIENTES,
  MOCK_MOVIMENTACOES
} from '../../data/mockData';
import {
  ItemConciliacao,
  FiltrosConciliacao,
  NotaFiscal,
  FiltrosNF,
  Contrato,
  ClienteTomador,
  MovimentacaoMensal,
  SituacaoConciliacao
} from '../../types';
import {
  IConciliacaoRepository,
  INotaFiscalRepository,
  IContratoRepository,
  IClienteRepository,
  IMovimentacaoRepository,
  ApiResponse
} from '../types';

/**
 * Adaptador Mock para Repositório de Conciliação.
 */
export class MockConciliacaoRepository implements IConciliacaoRepository {
  private itens: ItemConciliacao[] = [...INITIAL_CONCILIACAO_ITEMS];

  async listarItens(filtros?: Partial<FiltrosConciliacao>): Promise<ApiResponse<ItemConciliacao[]>> {
    let resultado = [...this.itens];

    if (filtros) {
      if (filtros.competencia) {
        resultado = resultado.filter(i => i.competencia === filtros.competencia);
      }
      if (filtros.empresaId) {
        resultado = resultado.filter(i => i.empresaEmissoraId === filtros.empresaId);
      }
      if (filtros.clienteId) {
        resultado = resultado.filter(i => i.clienteId === filtros.clienteId);
      }
      if (filtros.contratoId) {
        resultado = resultado.filter(i => i.contratoId === filtros.contratoId);
      }
      if (filtros.situacao) {
        resultado = resultado.filter(i => i.situacao === filtros.situacao);
      }
      if (filtros.somenteDivergentes) {
        resultado = resultado.filter(i => i.situacao === 'Divergente');
      }
      if (filtros.busca) {
        const termo = filtros.busca.toLowerCase();
        resultado = resultado.filter(i =>
          i.clienteNome.toLowerCase().includes(termo) ||
          i.codigoContrato.toLowerCase().includes(termo) ||
          i.linhaServicoDescricao.toLowerCase().includes(termo) ||
          i.numerosNFSE.some(n => n.toLowerCase().includes(termo))
        );
      }
    }

    return { data: resultado, error: null, status: 200 };
  }

  async obterPorId(id: string): Promise<ApiResponse<ItemConciliacao>> {
    const item = this.itens.find(i => i.id === id);
    if (!item) {
      return { data: null, error: `Item com ID ${id} não encontrado.`, status: 404 };
    }
    return { data: { ...item }, error: null, status: 200 };
  }

  async atualizarSituacao(
    id: string,
    novaSituacao: SituacaoConciliacao,
    responsavel: string,
    justificativa?: string
  ): Promise<ApiResponse<ItemConciliacao>> {
    const idx = this.itens.findIndex(i => i.id === id);
    if (idx === -1) {
      return { data: null, error: `Item com ID ${id} não encontrado.`, status: 404 };
    }

    const itemAtualizado: ItemConciliacao = {
      ...this.itens[idx],
      situacao: novaSituacao,
      responsavel,
      justificativa: justificativa || this.itens[idx].justificativa,
      historico: [
        ...this.itens[idx].historico,
        {
          id: `h-${Date.now()}`,
          dataHora: new Date().toISOString().replace('T', ' ').substring(0, 16),
          perfil: 'faturamento',
          usuarioNome: responsavel,
          acao: 'Alteração de Situação',
          detalhes: `Situação alterada para ${novaSituacao}. ${justificativa ? `Justificativa: ${justificativa}` : ''}`
        }
      ]
    };

    this.itens[idx] = itemAtualizado;

    return { data: { ...itemAtualizado }, error: null, status: 200 };
  }

  async atualizarValorPrevisto(
    id: string,
    novoValor: number,
    responsavel: string
  ): Promise<ApiResponse<ItemConciliacao>> {
    const idx = this.itens.findIndex(i => i.id === id);
    if (idx === -1) {
      return { data: null, error: `Item com ID ${id} não encontrado.`, status: 404 };
    }

    const valorAnterior = this.itens[idx].valorPrevistoAjustado;
    const itemAtualizado: ItemConciliacao = {
      ...this.itens[idx],
      valorPrevistoAjustado: novoValor,
      diferenca: novoValor - this.itens[idx].valorBrutoEmitidoTotal,
      historico: [
        ...this.itens[idx].historico,
        {
          id: `h-${Date.now()}`,
          dataHora: new Date().toISOString().replace('T', ' ').substring(0, 16),
          perfil: 'faturamento',
          usuarioNome: responsavel,
          acao: 'Ajuste de Valor Previsto',
          detalhes: `Valor previsto alterado de R$ ${valorAnterior.toFixed(2)} para R$ ${novoValor.toFixed(2)}`
        }
      ]
    };

    this.itens[idx] = itemAtualizado;

    return { data: { ...itemAtualizado }, error: null, status: 200 };
  }
}

/**
 * Adaptador Mock para Repositório de Notas Fiscais.
 */
export class MockNotaFiscalRepository implements INotaFiscalRepository {
  private notas: NotaFiscal[] = [...INITIAL_NOTAS_FISCAIS];

  async listarNotas(filtros?: Partial<FiltrosNF>): Promise<ApiResponse<NotaFiscal[]>> {
    let resultado = [...this.notas];

    if (filtros) {
      if (filtros.competencia) {
        resultado = resultado.filter(n => n.competencia === filtros.competencia);
      }
      if (filtros.empresaId) {
        resultado = resultado.filter(n => n.empresaEmissoraId === filtros.empresaId);
      }
      if (filtros.clienteId) {
        resultado = resultado.filter(n => n.clienteId === filtros.clienteId);
      }
      if (filtros.status) {
        resultado = resultado.filter(n => n.status === filtros.status);
      }
      if (filtros.busca) {
        const termo = filtros.busca.toLowerCase();
        resultado = resultado.filter(n =>
          n.clienteNome.toLowerCase().includes(termo) ||
          n.numeroNF.toLowerCase().includes(termo)
        );
      }
    }

    return { data: resultado, error: null, status: 200 };
  }

  async obterPorId(id: string): Promise<ApiResponse<NotaFiscal>> {
    const nota = this.notas.find(n => n.id === id);
    if (!nota) {
      return { data: null, error: `Nota Fiscal com ID ${id} não encontrada.`, status: 404 };
    }
    return { data: { ...nota }, error: null, status: 200 };
  }

  async atualizarStatus(
    id: string,
    novoStatus: any,
    usuario: string
  ): Promise<ApiResponse<NotaFiscal>> {
    const idx = this.notas.findIndex(n => n.id === id);
    if (idx === -1) {
      return { data: null, error: `Nota Fiscal com ID ${id} não encontrada.`, status: 404 };
    }

    const notaAtualizada: NotaFiscal = {
      ...this.notas[idx],
      status: novoStatus,
      historico: [
        ...this.notas[idx].historico,
        {
          id: `h-nf-${Date.now()}`,
          dataHora: new Date().toISOString().replace('T', ' ').substring(0, 16),
          perfil: 'faturamento',
          usuarioNome: usuario,
          acao: 'Alteração de Status da NF',
          detalhes: `Status atualizado para ${novoStatus}`
        }
      ]
    };

    this.notas[idx] = notaAtualizada;

    return { data: { ...notaAtualizada }, error: null, status: 200 };
  }
}

/**
 * Adaptador Mock para Repositório de Contratos.
 */
export class MockContratoRepository implements IContratoRepository {
  private contratos: Contrato[] = [...MOCK_CONTRATOS];

  async listarContratos(clienteId?: string): Promise<ApiResponse<Contrato[]>> {
    let resultado = [...this.contratos];
    if (clienteId) {
      resultado = resultado.filter(c => c.clienteId === clienteId);
    }
    return { data: resultado, error: null, status: 200 };
  }

  async obterPorId(id: string): Promise<ApiResponse<Contrato>> {
    const contrato = this.contratos.find(c => c.id === id);
    if (!contrato) {
      return { data: null, error: `Contrato com ID ${id} não encontrado.`, status: 404 };
    }
    return { data: { ...contrato }, error: null, status: 200 };
  }
}

/**
 * Adaptador Mock para Repositório de Clientes.
 */
export class MockClienteRepository implements IClienteRepository {
  private clientes: ClienteTomador[] = [...MOCK_CLIENTES];

  async listarClientes(): Promise<ApiResponse<ClienteTomador[]>> {
    return { data: [...this.clientes], error: null, status: 200 };
  }

  async obterPorId(id: string): Promise<ApiResponse<ClienteTomador>> {
    const cliente = this.clientes.find(c => c.id === id);
    if (!cliente) {
      return { data: null, error: `Cliente com ID ${id} não encontrado.`, status: 404 };
    }
    return { data: { ...cliente }, error: null, status: 200 };
  }
}

/**
 * Adaptador Mock para Repositório de Movimentações.
 */
export class MockMovimentacaoRepository implements IMovimentacaoRepository {
  private movimentacoes: MovimentacaoMensal[] = [...MOCK_MOVIMENTACOES];

  async listarMovimentacoes(competencia?: string): Promise<ApiResponse<MovimentacaoMensal[]>> {
    let resultado = [...this.movimentacoes];
    if (competencia) {
      resultado = resultado.filter(m => m.competenciaEfeito === competencia);
    }
    return { data: resultado, error: null, status: 200 };
  }

  async registrarMovimentacao(
    movimentacao: Omit<MovimentacaoMensal, 'id'>
  ): Promise<ApiResponse<MovimentacaoMensal>> {
    const novaMovimentacao: MovimentacaoMensal = {
      ...movimentacao,
      id: `mov-${Date.now()}`
    };
    this.movimentacoes.push(novaMovimentacao);
    return { data: novaMovimentacao, error: null, status: 201 };
  }
}
