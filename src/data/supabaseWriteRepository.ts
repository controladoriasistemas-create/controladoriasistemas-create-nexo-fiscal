/**
 * Funções de gravação (criar/atualizar) no Supabase, espelhando os
 * handlers que já existem em App.tsx. Cada função retorna o registro já
 * convertido para o formato do app (camelCase) com o ID real gerado pelo
 * banco — ou `null` se o Supabase não estiver configurado ou a gravação
 * falhar (nesse caso o app continua funcionando só em memória, como hoje).
 */
import { getSupabase } from '../lib/supabaseClient';
import { ClienteTomador, Contrato, LinhaServicoContrato, MovimentacaoMensal, NotaFiscal } from '../types';

// ---------------------------------------------------------------------------
// Clientes
// ---------------------------------------------------------------------------
function mapClienteFromDb(c: any): ClienteTomador {
  return {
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
  };
}

export async function salvarClienteSupabase(
  cliente: ClienteTomador | Omit<ClienteTomador, 'id'>
): Promise<ClienteTomador | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const payload = {
    nome: cliente.nome,
    nome_fantasia: cliente.nomeFantasia,
    cnpj: cliente.cnpj || null,
    documento_fiscal: cliente.documentoFiscal || cliente.cnpj || null,
    tipo_documento: cliente.tipoDocumento || (cliente.cnpj?.length === 11 ? 'cpf' : cliente.cnpj?.length === 14 ? 'cnpj' : null),
    modalidade_faturamento: cliente.modalidadeFaturamento,
    codigo_gcin: cliente.codigoGCin || null,
    endereco: cliente.endereco,
    municipio: cliente.municipio,
    uf: cliente.uf,
    email_financeiro: cliente.emailFinanceiro,
    responsavel_financeiro: cliente.responsavelFinanceiro,
    telefone: cliente.telefone,
    tipo_servico_padrao: cliente.tipoServicoPadrao,
    situacao: cliente.situacao,
    ativo: cliente.ativo,
    observacoes: cliente.observacoes,
    tem_divergencia_cadastral: cliente.temDivergenciaCadastral || false,
  };

  const temId = 'id' in cliente && !!cliente.id;
  const query = temId
    ? supabase.from('clientes').update(payload).eq('id', (cliente as ClienteTomador).id)
    : supabase.from('clientes').insert(payload);

  const { data, error } = await query.select().single();
  if (error) {
    console.error('[supabaseWriteRepository] Erro ao salvar cliente:', error);
    return null;
  }
  return mapClienteFromDb(data);
}

// ---------------------------------------------------------------------------
// Contratos + linhas de serviço
// ---------------------------------------------------------------------------
function mapContratoFromDb(c: any, clienteNome: string, empresaNome: string): Contrato {
  return {
    id: c.id,
    codigoContrato: c.codigo_contrato,
    clienteId: c.cliente_id,
    clienteNome,
    empresaEmissoraId: c.empresa_emissora_id,
    empresaEmissoraNome: empresaNome,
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
  };
}

export async function salvarContratoSupabase(
  contrato: Contrato,
  novasLinhas: LinhaServicoContrato[]
): Promise<{ contrato: Contrato; linhas: LinhaServicoContrato[] } | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const payloadContrato = {
    codigo_contrato: contrato.codigoContrato,
    codigo_gcin: null,
    cliente_id: contrato.clienteId,
    empresa_emissora_id: contrato.empresaEmissoraId,
    tipo_servico: contrato.tipoServico,
    valor_mensal_previsto: contrato.valorMensalPrevisto,
    dia_vencimento: contrato.diaVencimento || null,
    municipio_emissor: contrato.municipioEmissor,
    data_inicial: contrato.dataInicial || null,
    data_final: contrato.dataFinal || null,
    renovacao: contrato.renovacao,
    indice_reajuste: contrato.indiceReajuste,
    data_base_reajuste: contrato.dataBaseReajuste,
    responsavel_comercial: contrato.responsavelComercial,
    responsavel_operacional: contrato.responsavelOperacional,
    situacao: contrato.situacao,
    origem: contrato.origem,
    observacoes: contrato.observacoes,
    ativo: contrato.ativo,
    modalidade_faturamento: contrato.modalidadeFaturamento || 'pendente',
    cidade_atuacao: contrato.cidadeAtuacao || null,
    uf_atuacao: contrato.ufAtuacao || null,
    regime_tributacao: contrato.regimeTributacao || null,
    tipo_contrato: contrato.tipoContrato || null,
    sindicato: contrato.sindicato || null,
    reajuste_referencia: contrato.reajusteReferencia || null,
    ano_vigencia_valor: contrato.anoVigenciaValor || null,
    condicao_vencimento: contrato.condicaoVencimento || null,
    total_colaboradores: contrato.totalColaboradores || 0,
    margem_adm_percentual: contrato.margemAdmPercentual ?? null,
    margem_adm_lucro_percentual: contrato.margemAdmLucroPercentual ?? null,
    margem_adm_valor: contrato.margemAdmValor ?? null,
    margem_adm_lucro_valor: contrato.margemAdmLucroValor ?? null,
    imposto_percentual: contrato.impostoPercentual ?? null,
    imposto_valor: contrato.impostoValor ?? null,
    grupo: contrato.grupo || null,
    grupo_empresa: contrato.grupoEmpresa || null,
  };

  const temId = !!contrato.id && !contrato.id.startsWith('novo-');
  const queryContrato = temId
    ? supabase.from('contratos').update(payloadContrato).eq('id', contrato.id)
    : supabase.from('contratos').insert(payloadContrato);

  const { data: contratoSalvo, error: erroContrato } = await queryContrato.select().single();
  if (erroContrato) {
    console.error('[supabaseWriteRepository] Erro ao salvar contrato:', erroContrato);
    return null;
  }

  // Substitui as linhas de serviço do contrato (mesmo comportamento do
  // reducer local: remove as antigas, insere as novas).
  await supabase.from('linhas_servico_contrato').delete().eq('contrato_id', contratoSalvo.id);

  let linhasSalvas: LinhaServicoContrato[] = [];
  if (novasLinhas.length > 0) {
    const payloadLinhas = novasLinhas.map((l) => ({
      contrato_id: contratoSalvo.id,
      tipo_servico: l.tipoServico,
      descricao: l.descricao,
      unidade: l.unidade,
      quantidade: l.quantidade,
      valor_unitario: l.valorUnitario,
      valor_mensal: l.valorMensal,
      municipio_emissor: l.municipioEmissor,
      codigo_servico_municipal: l.codigoServicoMunicipal || null,
      item_lista_servicos: l.itemListaServicos || null,
      retencoes_indicacao: l.retencoesIndicacao,
      centro_custo: l.centroCusto || null,
      situacao: l.situacao,
    }));

    const { data: linhasData, error: erroLinhas } = await supabase
      .from('linhas_servico_contrato')
      .insert(payloadLinhas)
      .select();

    if (erroLinhas) {
      console.error('[supabaseWriteRepository] Erro ao salvar linhas de serviço:', erroLinhas);
    } else {
      linhasSalvas = (linhasData || []).map((l: any) => ({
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
        retencoesIndicacao: l.retencoes_indicacao,
        centroCusto: l.centro_custo || '',
        situacao: l.situacao,
      }));
    }
  }

  return {
    contrato: mapContratoFromDb(contratoSalvo, contrato.clienteNome, contrato.empresaEmissoraNome),
    linhas: linhasSalvas,
  };
}

// ---------------------------------------------------------------------------
// Movimentações
// ---------------------------------------------------------------------------
export async function salvarMovimentacaoSupabase(mov: MovimentacaoMensal): Promise<MovimentacaoMensal | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const payload = {
    cliente_id: mov.clienteId,
    contrato_id: mov.contratoId,
    competencia_efeito: mov.competenciaEfeito,
    tipo_movimentacao: mov.tipoMovimentacao,
    categoria: mov.categoria || 'ajuste',
    subtipo: mov.subtipo || null,
    codigo_movimentacao: mov.codigoMovimentacao || null,
    linha_servico_id: mov.linhaServicoId === 'Geral' ? null : mov.linhaServicoId,
    linha_servico_descricao: mov.linhaServicoDescricao || null,
    valor_anterior: mov.valorAnterior,
    valor_alteracao: mov.valorAlteracao,
    novo_valor: mov.novoValor,
    carater: mov.carater,
    origem: mov.origem,
    motivo: mov.motivo,
    responsavel: mov.responsavel,
    data_solicitacao: mov.dataSolicitacao || null,
    data_formalizacao: mov.dataFormalizacao || null,
    aplicado_em: mov.aplicadoEm || null,
    fonte_dados: mov.fonteDados || mov.origem,
    colaboradores_anteriores: mov.colaboradoresAnteriores ?? null,
    colaboradores_novos: mov.colaboradoresNovos ?? null,
    documento_referencia: mov.documentoReferencia,
    status: mov.status,
  };

  const temId = !!mov.id && !mov.id.startsWith('mov-');
  const query = temId
    ? supabase.from('movimentacoes').update(payload).eq('id', mov.id)
    : supabase.from('movimentacoes').insert(payload);

  const { data, error } = await query.select().single();
  if (error) {
    console.error('[supabaseWriteRepository] Erro ao salvar movimentação:', error);
    return null;
  }

  return {
    ...mov,
    id: data.id,
    dataRegistro: data.data_registro,
    statusIntegracao: data.status_integracao,
  };
}

// ---------------------------------------------------------------------------
// Notas Fiscais
// ---------------------------------------------------------------------------
export async function salvarNotaFiscalSupabase(nf: NotaFiscal): Promise<NotaFiscal | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const payload = {
    numero_nf: nf.numeroNF || null,
    empresa_emissora_id: nf.empresaEmissoraId,
    cliente_id: nf.clienteId,
    competencia: nf.competencia,
    competencia_fiscal: nf.competenciaFiscal || nf.competencia,
    competencia_servico: nf.competenciaServico || null,
    competencia_controle: nf.competenciaControle || nf.competencia,
    competencia_revisao_pendente: nf.competenciaRevisaoPendente ?? !nf.competenciaServico,
    fonte_dados: nf.fonteDados || 'manual',
    identificador_fonte: nf.identificadorFonte || null,
    capturado_em: nf.capturadoEm || new Date().toISOString(),
    data_emissao: nf.dataEmissao || null,
    municipio_emissor: nf.municipioEmissor,
    tipo_servico: nf.tipoServico,
    valor_previsto: nf.valorPrevisto,
    valor_bruto: nf.valorBruto,
    retencoes: nf.retencoes,
    valor_liquido: nf.valorLiquido,
    status: nf.status,
    observacoes: nf.observacoes,
    divergente: nf.divergente || false,
    divergencia_motivo: nf.divergenciaMotivo || null,
    cancelamento_motivo: nf.cancelamentoMotivo || null,
  };

  const temId = !!nf.id && !nf.id.startsWith('nf-');
  const query = temId
    ? supabase.from('notas_fiscais').update(payload).eq('id', nf.id)
    : supabase.from('notas_fiscais').insert(payload);

  const { data, error } = await query.select().single();
  if (error) {
    console.error('[supabaseWriteRepository] Erro ao salvar nota fiscal:', error);
    return null;
  }

  return { ...nf, id: data.id };
}
