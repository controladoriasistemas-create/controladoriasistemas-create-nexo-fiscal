/**
 * Busca os dados reais do Supabase e converte para o formato que o app já
 * usa (mesmos nomes de campo de src/types.ts). Só leitura por enquanto —
 * criar/editar registros continua sendo feito localmente (useState) até
 * conectarmos os formulários de cadastro numa próxima etapa.
 */
import { getSupabase } from '../lib/supabaseClient';
import {
  EmpresaEmissora,
  ClienteTomador,
  Contrato,
  LinhaServicoContrato,
  MovimentacaoMensal,
  NotaFiscal,
} from '../types';

export interface DadosApp {
  empresas: EmpresaEmissora[];
  clientes: ClienteTomador[];
  contratos: Contrato[];
  linhasServico: LinhaServicoContrato[];
  movimentacoes: MovimentacaoMensal[];
  notasFiscais: NotaFiscal[];
}

export async function buscarDadosApp(): Promise<DadosApp | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const [
    { data: empresasRaw, error: e1 },
    { data: clientesRaw, error: e2 },
    { data: contratosRaw, error: e3 },
    { data: linhasRaw, error: e4 },
    { data: movsRaw, error: e5 },
    { data: notasRaw, error: e6 },
  ] = await Promise.all([
    supabase.from('empresas_emissoras').select('*'),
    supabase.from('clientes').select('*'),
    supabase.from('contratos').select('*'),
    supabase.from('linhas_servico_contrato').select('*'),
    supabase.from('movimentacoes').select('*'),
    supabase.from('notas_fiscais').select('*'),
  ]);

  const erro = e1 || e2 || e3 || e4 || e5 || e6;
  if (erro) {
    console.error('[supabaseRepository] Erro ao buscar dados:', erro);
    return null;
  }

  const empresas: EmpresaEmissora[] = (empresasRaw || []).map((e: any) => ({
    id: e.id,
    nome: e.nome,
    sigla: e.sigla,
    cnpj: e.cnpj || undefined,
    municipioSede: e.municipio_sede,
    codigoInscricaoMunicipal: e.codigo_inscricao_municipal,
    corTag: e.cor_tag || '',
    ativo: e.ativo,
  }));

  const clientes: ClienteTomador[] = (clientesRaw || []).map((c: any) => ({
    id: c.id,
    nome: c.nome,
    nomeFantasia: c.nome_fantasia || '',
    cnpj: c.cnpj || '',
    documentoFiscal: c.documento_fiscal || undefined,
    tipoDocumento: c.tipo_documento || undefined,
    modalidadeFaturamento: c.modalidade_faturamento || 'pendente',
    codigoGCin: c.codigo_gcin || '',
    endereco: c.endereco || '',
    municipio: c.municipio || '',
    uf: c.uf || '',
    emailFinanceiro: c.email_financeiro || '',
    responsavelFinanceiro: c.responsavel_financeiro || '',
    telefone: c.telefone || '',
    tipoServicoPadrao: c.tipo_servico_padrao,
    situacao: c.situacao,
    ativo: c.ativo,
    observacoes: c.observacoes || '',
    temDivergenciaCadastral: c.tem_divergencia_cadastral,
  }));

  const mapaClienteNome = new Map(clientes.map((c) => [c.id, c.nome]));
  const mapaClienteCnpj = new Map(clientes.map((c) => [c.id, c.cnpj]));
  const mapaEmpresaNome = new Map(empresas.map((e) => [e.id, e.nome]));

  const contratos: Contrato[] = (contratosRaw || []).map((c: any) => ({
    id: c.id,
    codigoContrato: c.codigo_contrato,
    clienteId: c.cliente_id,
    clienteNome: mapaClienteNome.get(c.cliente_id) || '',
    empresaEmissoraId: c.empresa_emissora_id,
    empresaEmissoraNome: mapaEmpresaNome.get(c.empresa_emissora_id) || '',
    tipoServico: c.tipo_servico,
    valorMensalPrevisto: Number(c.valor_mensal_previsto),
    diaVencimento: c.dia_vencimento || 0,
    municipioEmissor: c.municipio_emissor,
    dataInicial: c.data_inicial || '',
    dataFinal: c.data_final || '',
    renovacao: c.renovacao || 'Manual',
    indiceReajuste: c.indice_reajuste || 'IPCA',
    dataBaseReajuste: c.data_base_reajuste || '',
    responsavelComercial: c.responsavel_comercial || '',
    responsavelOperacional: c.responsavel_operacional || '',
    situacao: c.situacao,
    origem: c.origem || 'GCin',
    observacoes: c.observacoes || '',
    ativo: c.ativo,
    modalidadeFaturamento: c.modalidade_faturamento || 'pendente',
    cidadeAtuacao: c.cidade_atuacao || '',
    ufAtuacao: c.uf_atuacao || '',
    regimeTributacao: c.regime_tributacao || '',
    tipoContrato: c.tipo_contrato || '',
    sindicato: c.sindicato || '',
    reajusteReferencia: c.reajuste_referencia || '',
    anoVigenciaValor: c.ano_vigencia_valor || undefined,
    condicaoVencimento: c.condicao_vencimento || '',
    totalColaboradores: Number(c.total_colaboradores || 0),
    margemAdmPercentual: Number(c.margem_adm_percentual || 0),
    margemAdmLucroPercentual: Number(c.margem_adm_lucro_percentual || 0),
    margemAdmValor: Number(c.margem_adm_valor || 0),
    margemAdmLucroValor: Number(c.margem_adm_lucro_valor || 0),
    impostoPercentual: Number(c.imposto_percentual || 0),
    impostoValor: Number(c.imposto_valor || 0),
    grupo: c.grupo || '',
    grupoEmpresa: c.grupo_empresa || '',
    linhaOrigem: c.linha_origem || undefined,
  }));

  const mapaCodigoContrato = new Map(contratos.map((c) => [c.id, c.codigoContrato]));

  const linhasServico: LinhaServicoContrato[] = (linhasRaw || []).map((l: any) => ({
    id: l.id,
    contratoId: l.contrato_id,
    tipoServico: l.tipo_servico,
    descricao: l.descricao,
    unidade: l.unidade,
    quantidade: Number(l.quantidade),
    valorUnitario: Number(l.valor_unitario),
    valorMensal: Number(l.valor_mensal),
    municipioEmissor: l.municipio_emissor,
    codigoServicoMunicipal: l.codigo_servico_municipal || '',
    itemListaServicos: l.item_lista_servicos || '',
    retencoesIndicacao: l.retencoes_indicacao || {
      iss: false, inss: false, irrf: false, pis: false, cofins: false, csll: false,
    },
    centroCusto: l.centro_custo || '',
    situacao: l.situacao,
  }));

  const movimentacoes: MovimentacaoMensal[] = (movsRaw || []).map((m: any) => ({
    id: m.id,
    clienteId: m.cliente_id,
    clienteNome: mapaClienteNome.get(m.cliente_id) || '',
    contratoId: m.contrato_id,
    codigoContrato: mapaCodigoContrato.get(m.contrato_id) || '',
    competenciaEfeito: m.competencia_efeito,
    tipoMovimentacao: m.tipo_movimentacao,
    categoria: m.categoria || undefined,
    subtipo: m.subtipo || undefined,
    codigoMovimentacao: m.codigo_movimentacao || undefined,
    linhaServicoId: m.linha_servico_id || 'Geral',
    linhaServicoDescricao: m.linha_servico_descricao || '',
    valorAnterior: Number(m.valor_anterior),
    valorAlteracao: Number(m.valor_alteracao),
    novoValor: Number(m.novo_valor),
    carater: m.carater,
    origem: m.origem,
    motivo: m.motivo || '',
    responsavel: m.responsavel || '',
    dataRegistro: m.data_registro,
    dataSolicitacao: m.data_solicitacao || undefined,
    dataFormalizacao: m.data_formalizacao || undefined,
    aplicadoEm: m.aplicado_em || undefined,
    fonteDados: m.fonte_dados || undefined,
    colaboradoresAnteriores: m.colaboradores_anteriores == null ? undefined : Number(m.colaboradores_anteriores),
    colaboradoresNovos: m.colaboradores_novos == null ? undefined : Number(m.colaboradores_novos),
    dataRegistradaGCin: m.data_registrada_gcin || '',
    dataUltimaSincronizacao: m.data_ultima_sincronizacao || '',
    statusIntegracao: m.status_integracao,
    documentoReferencia: m.documento_referencia || '',
    status: m.status,
  }));

  const notasFiscais: NotaFiscal[] = (notasRaw || []).map((n: any) => ({
    id: n.id,
    numeroNF: n.numero_nf || '',
    empresaEmissoraId: n.empresa_emissora_id,
    empresaEmissoraNome: mapaEmpresaNome.get(n.empresa_emissora_id) || '',
    clienteId: n.cliente_id,
    clienteNome: mapaClienteNome.get(n.cliente_id) || '',
    cnpjTomador: mapaClienteCnpj.get(n.cliente_id) || '',
    competencia: n.competencia,
    competenciaFiscal: n.competencia_fiscal || n.competencia,
    competenciaServico: n.competencia_servico || undefined,
    competenciaControle: n.competencia_controle || n.competencia,
    competenciaRevisaoPendente: n.competencia_revisao_pendente ?? true,
    dataEmissao: n.data_emissao || '',
    fonteDados: n.fonte_dados || 'legado',
    identificadorFonte: n.identificador_fonte || undefined,
    capturadoEm: n.capturado_em || undefined,
    municipioEmissor: n.municipio_emissor,
    tipoServico: n.tipo_servico,
    valorPrevisto: Number(n.valor_previsto || 0),
    valorBruto: Number(n.valor_bruto || 0),
    retencoes: n.retencoes || {
      issValor: 0, inssValor: 0, irrfValor: 0, pisValor: 0,
      cofinsValor: 0, csllValor: 0, outrasValor: 0, totalRetencoes: 0,
    },
    valorLiquido: Number(n.valor_liquido || 0),
    status: n.status,
    observacoes: n.observacoes || '',
    divergente: n.divergente || false,
    divergenciaMotivo: n.divergencia_motivo || undefined,
    cancelamentoMotivo: n.cancelamento_motivo || undefined,
    historico: [],
  }));

  return { empresas, clientes, contratos, linhasServico, movimentacoes, notasFiscais };
}
