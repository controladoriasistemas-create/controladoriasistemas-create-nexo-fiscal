-- Indices das chaves estrangeiras do dominio.
-- Preparam o banco para importacoes em volume e evitam varreduras completas
-- em joins, validacoes de integridade e exclusoes/alteracoes nas tabelas-pai.

CREATE INDEX IF NOT EXISTS idx_contratos_cliente_id
  ON public.contratos (cliente_id);
CREATE INDEX IF NOT EXISTS idx_contratos_empresa_emissora_id
  ON public.contratos (empresa_emissora_id);

CREATE INDEX IF NOT EXISTS idx_linhas_servico_contrato_contrato_id
  ON public.linhas_servico_contrato (contrato_id);

CREATE INDEX IF NOT EXISTS idx_movimentacoes_cliente_id
  ON public.movimentacoes (cliente_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_contrato_id
  ON public.movimentacoes (contrato_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_linha_servico_id
  ON public.movimentacoes (linha_servico_id);

CREATE INDEX IF NOT EXISTS idx_notas_fiscais_empresa_emissora_id
  ON public.notas_fiscais (empresa_emissora_id);
CREATE INDEX IF NOT EXISTS idx_notas_fiscais_cliente_id
  ON public.notas_fiscais (cliente_id);
CREATE INDEX IF NOT EXISTS idx_notas_fiscais_contrato_id
  ON public.notas_fiscais (contrato_id);

CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_cliente_id
  ON public.itens_conciliacao (cliente_id);
CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_contrato_id
  ON public.itens_conciliacao (contrato_id);
CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_linha_servico_id
  ON public.itens_conciliacao (linha_servico_id);
CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_empresa_emissora_id
  ON public.itens_conciliacao (empresa_emissora_id);

CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_nfse_nota_fiscal_id
  ON public.itens_conciliacao_nfse (nota_fiscal_id);

CREATE INDEX IF NOT EXISTS idx_historico_eventos_usuario_id
  ON public.historico_eventos (usuario_id);
