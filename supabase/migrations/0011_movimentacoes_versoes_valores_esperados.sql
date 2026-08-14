-- Motor contratual: evento -> componentes -> versao -> valor esperado.

ALTER TABLE public.movimentacoes
  ADD COLUMN IF NOT EXISTS codigo_movimentacao text,
  ADD COLUMN IF NOT EXISTS categoria text,
  ADD COLUMN IF NOT EXISTS subtipo text,
  ADD COLUMN IF NOT EXISTS data_solicitacao date,
  ADD COLUMN IF NOT EXISTS data_formalizacao date,
  ADD COLUMN IF NOT EXISTS aplicado_em timestamptz,
  ADD COLUMN IF NOT EXISTS aprovado_em timestamptz,
  ADD COLUMN IF NOT EXISTS aprovado_por uuid REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS fonte_dados text,
  ADD COLUMN IF NOT EXISTS hash_origem text,
  ADD COLUMN IF NOT EXISTS colaboradores_anteriores numeric(12,2),
  ADD COLUMN IF NOT EXISTS colaboradores_novos numeric(12,2);

UPDATE public.movimentacoes
SET categoria = COALESCE(
  categoria,
  CASE
    WHEN lower(tipo_movimentacao::text) LIKE '%encerr%' OR lower(tipo_movimentacao::text) LIKE '%suspens%' THEN 'baixa'
    WHEN lower(tipo_movimentacao::text) LIKE '%aditiv%' OR lower(tipo_movimentacao::text) LIKE '%reajust%' THEN 'aditamento'
    ELSE 'ajuste'
  END
);

ALTER TABLE public.movimentacoes
  DROP CONSTRAINT IF EXISTS movimentacoes_categoria_check,
  DROP CONSTRAINT IF EXISTS movimentacoes_competencia_efeito_formato_check,
  DROP CONSTRAINT IF EXISTS movimentacoes_colaboradores_check;

ALTER TABLE public.movimentacoes
  ADD CONSTRAINT movimentacoes_categoria_check
    CHECK (categoria IN ('alta', 'baixa', 'aditamento', 'ajuste')),
  ADD CONSTRAINT movimentacoes_competencia_efeito_formato_check
    CHECK (competencia_efeito ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  ADD CONSTRAINT movimentacoes_colaboradores_check
    CHECK (
      (colaboradores_anteriores IS NULL OR colaboradores_anteriores >= 0)
      AND (colaboradores_novos IS NULL OR colaboradores_novos >= 0)
    );

CREATE UNIQUE INDEX IF NOT EXISTS movimentacoes_codigo_unique
  ON public.movimentacoes (codigo_movimentacao)
  WHERE codigo_movimentacao IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS movimentacoes_hash_origem_unique
  ON public.movimentacoes (hash_origem)
  WHERE hash_origem IS NOT NULL;
CREATE INDEX IF NOT EXISTS movimentacoes_contrato_competencia_idx
  ON public.movimentacoes (contrato_id, competencia_efeito);
CREATE INDEX IF NOT EXISTS movimentacoes_status_idx
  ON public.movimentacoes (status);

CREATE TABLE IF NOT EXISTS public.componentes_movimentacao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  movimentacao_id uuid NOT NULL REFERENCES public.movimentacoes(id) ON DELETE CASCADE,
  tipo_componente text NOT NULL,
  descricao text,
  valor_impacto numeric(15,2) NOT NULL,
  quantidade_anterior numeric(15,4),
  quantidade_nova numeric(15,4),
  unidade text,
  criado_em timestamptz NOT NULL DEFAULT now(),
  CHECK (quantidade_anterior IS NULL OR quantidade_anterior >= 0),
  CHECK (quantidade_nova IS NULL OR quantidade_nova >= 0)
);

CREATE TABLE IF NOT EXISTS public.versoes_contratuais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id uuid NOT NULL REFERENCES public.contratos(id) ON DELETE RESTRICT,
  movimentacao_id uuid REFERENCES public.movimentacoes(id) ON DELETE RESTRICT,
  numero_versao integer NOT NULL CHECK (numero_versao > 0),
  vigencia_inicio date NOT NULL,
  vigencia_fim date,
  valor_mensal numeric(15,2) NOT NULL CHECK (valor_mensal >= 0),
  total_colaboradores numeric(12,2) NOT NULL DEFAULT 0 CHECK (total_colaboradores >= 0),
  dados_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  criado_em timestamptz NOT NULL DEFAULT now(),
  criado_por uuid REFERENCES auth.users(id),
  CHECK (vigencia_fim IS NULL OR vigencia_fim >= vigencia_inicio),
  UNIQUE (contrato_id, numero_versao),
  UNIQUE NULLS NOT DISTINCT (contrato_id, vigencia_inicio)
);

CREATE TABLE IF NOT EXISTS public.valores_esperados_contrato (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id uuid NOT NULL REFERENCES public.contratos(id) ON DELETE RESTRICT,
  versao_contratual_id uuid NOT NULL REFERENCES public.versoes_contratuais(id) ON DELETE RESTRICT,
  competencia text NOT NULL,
  valor_esperado numeric(15,2) NOT NULL CHECK (valor_esperado >= 0),
  calculado_em timestamptz NOT NULL DEFAULT now(),
  memoria_calculo jsonb NOT NULL DEFAULT '{}'::jsonb,
  CHECK (competencia ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  UNIQUE (contrato_id, competencia)
);

CREATE INDEX IF NOT EXISTS componentes_movimentacao_id_idx
  ON public.componentes_movimentacao (movimentacao_id);
CREATE INDEX IF NOT EXISTS versoes_contrato_vigencia_idx
  ON public.versoes_contratuais (contrato_id, vigencia_inicio, vigencia_fim);
CREATE INDEX IF NOT EXISTS valores_esperados_competencia_idx
  ON public.valores_esperados_contrato (competencia);

ALTER TABLE public.componentes_movimentacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.versoes_contratuais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.valores_esperados_contrato ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura autenticada componentes movimentacao" ON public.componentes_movimentacao
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Leitura autenticada versoes contratuais" ON public.versoes_contratuais
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Leitura autenticada valores esperados" ON public.valores_esperados_contrato
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Controladoria gerencia componentes movimentacao" ON public.componentes_movimentacao
  FOR ALL TO authenticated
  USING (public.meu_perfil() IN ('controladoria', 'admin'))
  WITH CHECK (public.meu_perfil() IN ('controladoria', 'admin'));
CREATE POLICY "Controladoria gerencia versoes contratuais" ON public.versoes_contratuais
  FOR ALL TO authenticated
  USING (public.meu_perfil() IN ('controladoria', 'admin'))
  WITH CHECK (public.meu_perfil() IN ('controladoria', 'admin'));
CREATE POLICY "Controladoria gerencia valores esperados" ON public.valores_esperados_contrato
  FOR ALL TO authenticated
  USING (public.meu_perfil() IN ('controladoria', 'admin'))
  WITH CHECK (public.meu_perfil() IN ('controladoria', 'admin'));

-- Impede duas versoes do mesmo contrato com vigencias sobrepostas.
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE public.versoes_contratuais
  DROP CONSTRAINT IF EXISTS versoes_contratuais_sem_sobreposicao;
ALTER TABLE public.versoes_contratuais
  ADD CONSTRAINT versoes_contratuais_sem_sobreposicao
  EXCLUDE USING gist (
    contrato_id WITH =,
    daterange(vigencia_inicio, COALESCE(vigencia_fim + 1, 'infinity'::date), '[)') WITH &&
  );
