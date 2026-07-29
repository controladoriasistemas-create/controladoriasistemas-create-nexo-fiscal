export type SituacaoLinha = 
  | 'Em preparação' 
  | 'Aguardando análise' 
  | 'Com pendência' 
  | 'Validado pelo Faturamento' 
  | 'Fechado para emissão' 
  | 'Alterado após validação' 
  | 'Reaberto';

export type TipoServico = 'mão de obra' | 'vigilância' | 'CFTV' | 'portaria' | 'administração';

export interface MovimentacaoLinha {
  id: string;
  tipo: 'fixa' | 'eventual';
  subtipo: 'acrescimo' | 'desconto' | 'glosa';
  descricao: string;
  valor: number;
  origem: string;
  dataRegistro: string;
}

export interface ServicoExtraLinha {
  id: string;
  descricao: string;
  valor: number;
  status: 'Validado' | 'Em aprovação' | 'Rejeitado';
  origem: string;
  dataSolicitacao: string;
}

export interface OrigemCampo {
  campo: string;
  fonte: string;
  dataSincronizacao: string;
  sistemaRef: string;
}

export interface LinhaFaturavel {
  id: string;
  cliente: string;
  codigoGCin: string;
  cnpj: string;
  contrato: string;
  servico: string;
  tipoServico: TipoServico;
  competencia: string;
  vigenciaInicio: string;
  vigenciaFim: string;
  vigenciaProximaFim?: boolean;
  empresaEmissora: string;
  municipioEmissor: string;
  valorRecorrente: number;
  movimentacaoFixa: number;
  movimentacaoEventual: number;
  servicoExtra: number;
  previstoAjustado: number;
  situacao: SituacaoLinha;
  alteradoAposValidacao: boolean;
  comPendencia: boolean;
  auditoria: {
    origemPrincipal: string;
    ultimaAlteracao: string;
    usuario: string;
    versaoMapa: string;
  };
  detalhes: {
    movimentacoesAplicadas: MovimentacaoLinha[];
    servicosExtrasAplicados: ServicoExtraLinha[];
    origemInformacoes: OrigemCampo[];
    observacoesEPendencias: string[];
  };
}

export interface FiltrosMapa {
  competencia: string;
  empresaEmissora: string;
  cliente: string;
  contrato: string;
  tipoServico: string;
  municipioEmissor: string;
  situacao: string;
  somenteComPendencia: boolean;
  somenteAlteradosAposValidacao: boolean;
  buscaTextual: string;
}
