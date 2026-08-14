export type Municipio = 'Vitória' | 'Vila Velha';

export type TipoServico = 
  | 'mão de obra' 
  | 'vigilância' 
  | 'CFTV' 
  | 'portaria' 
  | 'administração' 
  | 'limpeza'
  | 'conservação'
  | 'consultoria'
  | 'outros';

export type StatusNF = 
  | 'previsto' 
  | 'aguardando medição' 
  | 'liberado para emissão' 
  | 'emitido' 
  | 'divergente' 
  | 'cancelado' 
  | 'tratado';

export type PerfilUsuario = 'faturamento' | 'controladoria' | 'lideranca' | 'admin';

export type SituacaoConciliacao = 
  | 'Pendente de emissão' 
  | 'Conciliado' 
  | 'Divergente' 
  | 'Não vinculado' 
  | 'Tratado';

export type MotivoDivergencia = 
  | 'Nenhum' 
  | 'Valor divergente' 
  | 'Serviço divergente' 
  | 'Cliente não localizado' 
  | 'Contrato não localizado' 
  | 'NFS-e duplicada' 
  | 'NFS-e cancelada' 
  | 'Outro';

export type EtapaDivergencia = 
  | 'Identificado' 
  | 'Em análise' 
  | 'Aguardando ação' 
  | 'Aprovado' 
  | 'Concluído';

export type TipoTratamento = 
  | 'emissão corrigida' 
  | 'diferença validada' 
  | 'glosa confirmada' 
  | 'movimentação aguardando GCin' 
  | 'cadastro corrigido' 
  | 'NFS-e cancelada e substituída' 
  | 'outro';

export interface ItemConciliacao {
  id: string;
  competencia: string;
  clienteId: string;
  clienteNome: string;
  cnpjTomador: string;
  empresaEmissoraId: string;
  empresaEmissoraNome: string;
  contratoId: string;
  codigoContrato: string;
  linhaServicoId: string;
  linhaServicoDescricao: string;
  tipoServico: TipoServico;
  municipioEmissor: Municipio;
  valorContratualBase: number;
  movimentacoesAjustes: number;
  detalheMovimentacoes: string;
  valorPrevistoAjustado: number;
  nfsEIds: string[];
  numerosNFSE: string[];
  dataEmissao: string;
  valorBrutoEmitidoTotal: number;
  valorLiquidoEmitidoTotal: number;
  diferenca: number;
  situacao: SituacaoConciliacao;
  motivoDivergencia: MotivoDivergencia;
  etapaDivergencia?: EtapaDivergencia;
  responsavel: string;
  justificativa: string;
  tipoTratamento?: TipoTratamento;
  documentoReferencia?: string;
  dataTratamento?: string;
  resultadoTratamento?: string;
  origemGCin: string;
  dataSyncGCin: string;
  origemPortal: string;
  dataConsultaPortal: string;
  historico: HistoricoItem[];
}

export interface FiltrosConciliacao {
  competencia: string;
  empresaId: string;
  clienteId: string;
  cnpj: string;
  contratoId: string;
  linhaServicoId: string;
  municipio: string;
  situacao: string;
  responsavel: string;
  somenteDivergentes: boolean;
  busca: string;
}

export interface RetencoesDetail {
  issValor: number;
  inssValor: number;
  irrfValor: number;
  pisValor: number;
  cofinsValor: number;
  csllValor: number;
  pisCofinsCsllValor?: number;
  outrasValor: number;
  totalRetencoes: number;
}

export interface HistoricoItem {
  id: string;
  dataHora: string;
  perfil: PerfilUsuario;
  usuarioNome: string;
  acao: string;
  detalhes: string;
}

export interface NotaFiscal {
  id: string;
  numeroNF: string;
  empresaEmissoraId: string;
  empresaEmissoraNome: string;
  clienteId: string;
  clienteNome: string;
  cnpjTomador: string;
  competencia: string; // MM/YYYY e.g. "07/2026"
  competenciaFiscal?: string;
  competenciaServico?: string;
  competenciaControle?: string;
  competenciaRevisaoPendente?: boolean;
  dataEmissao: string; // YYYY-MM-DD or ""
  fonteDados?: 'prefeitura_vitoria' | 'prefeitura_vila_velha' | 'manual' | 'legado' | 'outro';
  identificadorFonte?: string;
  capturadoEm?: string;
  municipioEmissor: Municipio;
  tipoServico: TipoServico;
  valorPrevisto: number;
  valorBruto: number; // Valor bruto emitido
  retencoes: RetencoesDetail;
  valorLiquido: number; // Valor líquido emitido
  status: StatusNF;
  observacoes: string;
  divergente?: boolean;
  divergenciaMotivo?: string;
  cancelamentoMotivo?: string;
  historico: HistoricoItem[];
}

export interface ApropriacaoNotaFiscal {
  id: string;
  notaFiscalId: string;
  competenciaServico: string;
  valorApropriado: number;
  percentual?: number;
  origemIdentificacao: 'automatica' | 'manual';
  confirmado: boolean;
  observacao?: string;
}

export interface EmpresaEmissora {
  id: string;
  nome: string;
  sigla: string;
  cnpj?: string;
  municipioSede: Municipio;
  codigoInscricaoMunicipal: string;
  corTag: string;
  ativo: boolean;
}

export interface RetencoesIndicacao {
  iss: boolean;
  inss: boolean;
  irrf: boolean;
  pis: boolean;
  cofins: boolean;
  csll: boolean;
}

export interface LinhaServicoContrato {
  id: string;
  contratoId: string;
  tipoServico: TipoServico;
  descricao: string;
  unidade: 'Mês' | 'Hora' | 'Posto' | 'Unid' | 'Outro';
  quantidade: number;
  valorUnitario: number;
  valorMensal: number; // quantidade * valorUnitario
  municipioEmissor: Municipio;
  codigoServicoMunicipal: string;
  itemListaServicos: string;
  retencoesIndicacao: RetencoesIndicacao;
  centroCusto: string;
  situacao: 'ativa' | 'inativa';
}

export interface ClienteTomador {
  id: string;
  nome: string; // Razão Social
  nomeFantasia: string;
  cnpj: string; // Obrigatório para NFS-e; vazio para recibo
  documentoFiscal?: string;
  tipoDocumento?: 'cpf' | 'cnpj';
  modalidadeFaturamento: 'nfse' | 'recibo' | 'cortesia' | 'extra' | 'pendente';
  codigoGCin: string; // Código externo do GCin
  endereco: string;
  municipio: string;
  uf: string;
  emailFinanceiro: string;
  responsavelFinanceiro: string;
  telefone: string;
  tipoServicoPadrao: TipoServico;
  situacao: 'ativo' | 'inativo';
  ativo: boolean;
  observacoes: string;
  temDivergenciaCadastral?: boolean;
  historico?: HistoricoItem[];
}

export type RenovacaoTipo = 'Automática' | 'Manual' | 'Não renovar';
export type IndiceReajuste = 'IPCA' | 'IGP-M' | 'INPC' | 'Fixo';
export type OrigemDado = 'GCin' | 'Planilha' | 'Cadastro manual' | 'Outro';
export type SituacaoContrato = 'ativo' | 'inativo' | 'encerrado' | 'suspenso';

export interface Contrato {
  id: string;
  codigoContrato: string; // Número/código do contrato
  clienteId: string;
  clienteNome: string;
  empresaEmissoraId: string;
  empresaEmissoraNome: string;
  tipoServico: TipoServico;
  valorMensalPrevisto: number; // Soma das linhas ativas
  diaVencimento: number;
  municipioEmissor: Municipio;
  dataInicial: string; // YYYY-MM-DD
  dataFinal: string; // YYYY-MM-DD
  renovacao: RenovacaoTipo;
  indiceReajuste: IndiceReajuste;
  dataBaseReajuste: string; // ex: 'Janeiro', '01/01'
  responsavelComercial: string;
  responsavelOperacional: string;
  situacao: SituacaoContrato;
  origem: OrigemDado;
  observacoes: string;
  ativo: boolean;
  modalidadeFaturamento?: 'nfse' | 'recibo' | 'cortesia' | 'extra' | 'pendente';
  cidadeAtuacao?: string;
  ufAtuacao?: string;
  regimeTributacao?: string;
  tipoContrato?: string;
  sindicato?: string;
  reajusteReferencia?: string;
  anoVigenciaValor?: number;
  condicaoVencimento?: string;
  totalColaboradores?: number;
  margemAdmPercentual?: number;
  margemAdmLucroPercentual?: number;
  margemAdmValor?: number;
  margemAdmLucroValor?: number;
  impostoPercentual?: number;
  impostoValor?: number;
  grupo?: string;
  grupoEmpresa?: string;
  linhaOrigem?: number;
  historico?: HistoricoItem[];
}

export type TipoMovimentacao = 
  | 'Aditivo contratual' 
  | 'Reajuste' 
  | 'Glosa' 
  | 'Desconto eventual' 
  | 'Acréscimo eventual' 
  | 'Suspensão' 
  | 'Encerramento' 
  | 'Correção cadastral';

export type CaraterMovimentacao = 'Fixo' | 'Eventual';
export type OrigemMovimentacao = 'SharePoint' | 'Planilha local' | 'Comunicado' | 'Comercial' | 'Manual' | 'GCin';
export type StatusMovimentacao = 'detectado' | 'em análise' | 'pendente' | 'aprovado' | 'aplicado' | 'rejeitado';
export type CategoriaMovimentacao = 'alta' | 'baixa' | 'aditamento' | 'ajuste';
export type StatusIntegracaoGCin = 'Sincronizado' | 'Aguardando sincronização' | 'Divergente' | 'Não localizado no GCin';

export interface MovimentacaoMensal {
  id: string;
  clienteId: string;
  clienteNome: string;
  contratoId: string;
  codigoContrato: string;
  competenciaEfeito: string; // MM/YYYY e.g. "08/2026"
  tipoMovimentacao: TipoMovimentacao;
  categoria?: CategoriaMovimentacao;
  subtipo?: string;
  codigoMovimentacao?: string;
  linhaServicoId: string; // 'Geral' ou ID da linha de serviço
  linhaServicoDescricao?: string;
  valorAnterior: number;
  valorAlteracao: number;
  novoValor: number;
  carater: CaraterMovimentacao;
  origem: OrigemMovimentacao;
  motivo: string;
  responsavel: string;
  dataRegistro: string; // YYYY-MM-DD ou YYYY-MM-DD HH:mm
  dataSolicitacao?: string;
  dataFormalizacao?: string;
  aplicadoEm?: string;
  fonteDados?: string;
  colaboradoresAnteriores?: number;
  colaboradoresNovos?: number;
  dataRegistradaGCin: string; // e.g. "20/07/2026 14:30"
  dataUltimaSincronizacao: string; // e.g. "23/07/2026 08:30"
  statusIntegracao: StatusIntegracaoGCin;
  documentoReferencia: string; // Texto sem upload
  status: StatusMovimentacao;
}

export interface ComponenteMovimentacao {
  id: string;
  movimentacaoId: string;
  tipoComponente: string;
  descricao?: string;
  valorImpacto: number;
  quantidadeAnterior?: number;
  quantidadeNova?: number;
  unidade?: string;
}

export interface VersaoContratual {
  id: string;
  contratoId: string;
  movimentacaoId?: string;
  numeroVersao: number;
  vigenciaInicio: string;
  vigenciaFim?: string;
  valorMensal: number;
  totalColaboradores: number;
  dadosSnapshot: Record<string, unknown>;
}

export interface ValorEsperadoContrato {
  id: string;
  contratoId: string;
  versaoContratualId: string;
  competencia: string;
  valorEsperado: number;
  memoriaCalculo: Record<string, unknown>;
}

export interface FiltrosNF {
  competencia: string;
  empresaId: string;
  clienteId: string;
  tipoServico: string;
  municipio: string;
  status: string;
  busca: string;
}

export interface ProfileInfo {
  id: PerfilUsuario;
  nome: string;
  cargo: string;
  descricao: string;
  corBadge: string;
}

export type SituacaoServicoExtra = 
  | 'Aguardando validação' 
  | 'Aguardando emissão' 
  | 'Conciliado' 
  | 'Divergente' 
  | 'Tratado' 
  | 'Descartado';

export type OrigemServicoExtra = 
  | 'GCin' 
  | 'E-mail' 
  | 'XML da NFS-e' 
  | 'Portal fiscal' 
  | 'Cadastro manual';

export type TipoServicoExtra = 
  | 'Posto adicional' 
  | 'Cobertura de férias' 
  | 'Evento' 
  | 'Instalação' 
  | 'Manutenção extraordinária' 
  | 'Equipamento adicional' 
  | 'Hora extra' 
  | 'Material' 
  | 'Outro';

export type ConfiancaIdentificacao = 'Alta' | 'Média' | 'Baixa';

export interface ItemServicoExtra {
  id: string;
  competencia: string;
  clienteNome: string;
  cnpjTomador: string;
  empresaEmissoraNome: string;
  tipoServicoExtra: TipoServicoExtra;
  descricao: string;
  periodoExecucao: string;
  valorEsperado: number;
  origem: OrigemServicoExtra;
  nfseNumero?: string;
  statusNfse?: 'Emitida' | 'Cancelada' | 'Pendente';
  valorBrutoEmitido: number;
  diferenca: number;
  confianca: ConfiancaIdentificacao;
  situacao: SituacaoServicoExtra;
  semVinculo?: boolean;
  identificacaoSugerida?: string;
}

export interface FiltrosServicoExtra {
  competencia: string;
  empresaEmissora: string;
  cliente: string;
  tipoServicoExtra: string;
  origem: string;
  situacao: string;
  confianca: string;
  somenteDivergente: boolean;
  busca: string;
}

