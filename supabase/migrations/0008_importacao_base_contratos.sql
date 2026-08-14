-- Estrutura segura para importar a base contratual de agosto/2026.

ALTER TABLE public.clientes
  ADD COLUMN IF NOT EXISTS documento_fiscal text,
  ADD COLUMN IF NOT EXISTS tipo_documento text;

UPDATE public.clientes
SET documento_fiscal = regexp_replace(cnpj, '\D', '', 'g'),
    tipo_documento = CASE
      WHEN length(regexp_replace(cnpj, '\D', '', 'g')) = 11 THEN 'cpf'
      WHEN length(regexp_replace(cnpj, '\D', '', 'g')) = 14 THEN 'cnpj'
      ELSE NULL
    END
WHERE documento_fiscal IS NULL AND cnpj IS NOT NULL;

ALTER TABLE public.clientes
  DROP CONSTRAINT IF EXISTS clientes_tipo_documento_check;
ALTER TABLE public.clientes
  ADD CONSTRAINT clientes_tipo_documento_check
  CHECK (tipo_documento IS NULL OR tipo_documento IN ('cpf', 'cnpj'));

ALTER TABLE public.clientes
  ALTER COLUMN modalidade_faturamento SET DEFAULT 'pendente',
  DROP CONSTRAINT IF EXISTS clientes_modalidade_faturamento_check;
ALTER TABLE public.clientes
  ADD CONSTRAINT clientes_modalidade_faturamento_check
  CHECK (modalidade_faturamento IN ('nfse', 'recibo', 'cortesia', 'extra', 'pendente'));

CREATE UNIQUE INDEX IF NOT EXISTS clientes_documento_fiscal_unique
  ON public.clientes (documento_fiscal)
  WHERE documento_fiscal IS NOT NULL;

ALTER TABLE public.empresas_emissoras
  ALTER COLUMN municipio_sede DROP NOT NULL,
  ALTER COLUMN codigo_inscricao_municipal DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS cadastro_fiscal_pendente boolean NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS empresas_emissoras_nome_normalizado_unique
  ON public.empresas_emissoras (upper(btrim(nome)));

ALTER TABLE public.contratos
  ALTER COLUMN municipio_emissor DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS modalidade_faturamento text NOT NULL DEFAULT 'pendente',
  ADD COLUMN IF NOT EXISTS cidade_atuacao text,
  ADD COLUMN IF NOT EXISTS uf_atuacao char(2),
  ADD COLUMN IF NOT EXISTS regime_tributacao text,
  ADD COLUMN IF NOT EXISTS tipo_contrato text,
  ADD COLUMN IF NOT EXISTS sindicato text,
  ADD COLUMN IF NOT EXISTS reajuste_referencia text,
  ADD COLUMN IF NOT EXISTS ano_vigencia_valor smallint,
  ADD COLUMN IF NOT EXISTS condicao_vencimento text,
  ADD COLUMN IF NOT EXISTS total_colaboradores numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS margem_adm_percentual numeric(12,8),
  ADD COLUMN IF NOT EXISTS margem_adm_lucro_percentual numeric(12,8),
  ADD COLUMN IF NOT EXISTS margem_adm_valor numeric(15,2),
  ADD COLUMN IF NOT EXISTS margem_adm_lucro_valor numeric(15,2),
  ADD COLUMN IF NOT EXISTS imposto_percentual numeric(12,8),
  ADD COLUMN IF NOT EXISTS imposto_valor numeric(15,2),
  ADD COLUMN IF NOT EXISTS grupo text,
  ADD COLUMN IF NOT EXISTS grupo_empresa text,
  ADD COLUMN IF NOT EXISTS nome_cliente_origem text,
  ADD COLUMN IF NOT EXISTS linha_origem integer,
  ADD COLUMN IF NOT EXISTS hash_origem text;

ALTER TABLE public.contratos
  DROP CONSTRAINT IF EXISTS contratos_modalidade_faturamento_check;
ALTER TABLE public.contratos
  ADD CONSTRAINT contratos_modalidade_faturamento_check
  CHECK (modalidade_faturamento IN ('nfse', 'recibo', 'cortesia', 'extra', 'pendente'));
ALTER TABLE public.contratos
  DROP CONSTRAINT IF EXISTS contratos_ano_vigencia_valor_check;
ALTER TABLE public.contratos
  ADD CONSTRAINT contratos_ano_vigencia_valor_check
  CHECK (ano_vigencia_valor IS NULL OR ano_vigencia_valor BETWEEN 2000 AND 2200);
ALTER TABLE public.contratos
  DROP CONSTRAINT IF EXISTS contratos_dia_vencimento_check;
ALTER TABLE public.contratos
  ADD CONSTRAINT contratos_dia_vencimento_check
  CHECK (dia_vencimento IS NULL OR dia_vencimento BETWEEN 1 AND 31);

CREATE UNIQUE INDEX IF NOT EXISTS contratos_hash_origem_unique
  ON public.contratos (hash_origem)
  WHERE hash_origem IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.lotes_importacao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competencia date NOT NULL,
  nome_arquivo text NOT NULL,
  hash_arquivo text NOT NULL UNIQUE,
  total_linhas integer NOT NULL CHECK (total_linhas >= 0),
  status text NOT NULL CHECK (status IN ('processando', 'concluido', 'revertido', 'erro')),
  importado_por uuid REFERENCES auth.users(id),
  importado_em timestamptz NOT NULL DEFAULT now(),
  revertido_em timestamptz,
  observacoes text
);

CREATE TABLE IF NOT EXISTS public.linhas_importacao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lote_id uuid NOT NULL REFERENCES public.lotes_importacao(id) ON DELETE RESTRICT,
  linha_origem integer NOT NULL,
  hash_linha text NOT NULL,
  cliente_id uuid REFERENCES public.clientes(id),
  contrato_id uuid REFERENCES public.contratos(id),
  status text NOT NULL CHECK (status IN ('importado', 'revisar', 'rejeitado', 'revertido')),
  motivo text,
  criado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lote_id, linha_origem),
  UNIQUE (hash_linha)
);

ALTER TABLE public.lotes_importacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.linhas_importacao ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin gerencia lotes importacao" ON public.lotes_importacao
  FOR ALL TO authenticated
  USING (public.meu_perfil() = 'admin')
  WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Controladoria le lotes importacao" ON public.lotes_importacao
  FOR SELECT TO authenticated
  USING (public.meu_perfil() = 'controladoria');
CREATE POLICY "Admin gerencia linhas importacao" ON public.linhas_importacao
  FOR ALL TO authenticated
  USING (public.meu_perfil() = 'admin')
  WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Controladoria le linhas importacao" ON public.linhas_importacao
  FOR SELECT TO authenticated
  USING (public.meu_perfil() = 'controladoria');

CREATE INDEX IF NOT EXISTS idx_linhas_importacao_lote_id
  ON public.linhas_importacao (lote_id);
CREATE INDEX IF NOT EXISTS idx_linhas_importacao_cliente_id
  ON public.linhas_importacao (cliente_id);
CREATE INDEX IF NOT EXISTS idx_linhas_importacao_contrato_id
  ON public.linhas_importacao (contrato_id);
