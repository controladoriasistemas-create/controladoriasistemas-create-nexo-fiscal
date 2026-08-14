-- Separa a data/competencia fiscal da competencia real da prestacao.
-- A competencia do servico nunca e inferida apenas pela data de emissao.

ALTER TABLE public.notas_fiscais
  ADD COLUMN IF NOT EXISTS competencia_fiscal text,
  ADD COLUMN IF NOT EXISTS competencia_servico text,
  ADD COLUMN IF NOT EXISTS competencia_controle text,
  ADD COLUMN IF NOT EXISTS fonte_dados text,
  ADD COLUMN IF NOT EXISTS identificador_fonte text,
  ADD COLUMN IF NOT EXISTS capturado_em timestamptz,
  ADD COLUMN IF NOT EXISTS competencia_revisao_pendente boolean NOT NULL DEFAULT true;

UPDATE public.notas_fiscais
SET
  competencia_fiscal = COALESCE(
    competencia_fiscal,
    CASE WHEN data_emissao IS NOT NULL THEN to_char(data_emissao, 'MM/YYYY') END,
    competencia
  ),
  competencia_controle = COALESCE(competencia_controle, competencia),
  fonte_dados = COALESCE(fonte_dados, 'legado'),
  capturado_em = COALESCE(capturado_em, criado_em, now());

ALTER TABLE public.notas_fiscais
  DROP CONSTRAINT IF EXISTS notas_fiscais_competencia_fiscal_formato_check,
  DROP CONSTRAINT IF EXISTS notas_fiscais_competencia_servico_formato_check,
  DROP CONSTRAINT IF EXISTS notas_fiscais_competencia_controle_formato_check,
  DROP CONSTRAINT IF EXISTS notas_fiscais_fonte_dados_check;

ALTER TABLE public.notas_fiscais
  ADD CONSTRAINT notas_fiscais_competencia_fiscal_formato_check
    CHECK (competencia_fiscal IS NULL OR competencia_fiscal ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  ADD CONSTRAINT notas_fiscais_competencia_servico_formato_check
    CHECK (competencia_servico IS NULL OR competencia_servico ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  ADD CONSTRAINT notas_fiscais_competencia_controle_formato_check
    CHECK (competencia_controle IS NULL OR competencia_controle ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  ADD CONSTRAINT notas_fiscais_fonte_dados_check
    CHECK (fonte_dados IS NULL OR fonte_dados IN (
      'prefeitura_vitoria', 'prefeitura_vila_velha', 'manual', 'legado', 'outro'
    ));

CREATE UNIQUE INDEX IF NOT EXISTS notas_fiscais_fonte_identificador_unique
  ON public.notas_fiscais (fonte_dados, identificador_fonte)
  WHERE identificador_fonte IS NOT NULL;

CREATE INDEX IF NOT EXISTS notas_fiscais_competencia_fiscal_idx
  ON public.notas_fiscais (competencia_fiscal);
CREATE INDEX IF NOT EXISTS notas_fiscais_competencia_servico_idx
  ON public.notas_fiscais (competencia_servico);
CREATE INDEX IF NOT EXISTS notas_fiscais_competencia_controle_idx
  ON public.notas_fiscais (competencia_controle);
CREATE INDEX IF NOT EXISTS notas_fiscais_revisao_competencia_idx
  ON public.notas_fiscais (competencia_revisao_pendente)
  WHERE competencia_revisao_pendente;

CREATE TABLE IF NOT EXISTS public.apropriacoes_notas_fiscais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nota_fiscal_id uuid NOT NULL REFERENCES public.notas_fiscais(id) ON DELETE CASCADE,
  competencia_servico text NOT NULL,
  valor_apropriado numeric(15,2) NOT NULL CHECK (valor_apropriado >= 0),
  percentual numeric(7,4) CHECK (percentual IS NULL OR percentual BETWEEN 0 AND 100),
  origem_identificacao text NOT NULL DEFAULT 'manual'
    CHECK (origem_identificacao IN ('automatica', 'manual')),
  confirmado boolean NOT NULL DEFAULT false,
  observacao text,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT apropriacoes_nf_competencia_formato_check
    CHECK (competencia_servico ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  CONSTRAINT apropriacoes_nf_competencia_unique
    UNIQUE (nota_fiscal_id, competencia_servico)
);

CREATE INDEX IF NOT EXISTS apropriacoes_nf_nota_id_idx
  ON public.apropriacoes_notas_fiscais (nota_fiscal_id);
CREATE INDEX IF NOT EXISTS apropriacoes_nf_competencia_idx
  ON public.apropriacoes_notas_fiscais (competencia_servico);

ALTER TABLE public.apropriacoes_notas_fiscais ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura autenticada apropriacoes notas fiscais"
  ON public.apropriacoes_notas_fiscais
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Escrita apropriacoes notas fiscais - fat/controladoria"
  ON public.apropriacoes_notas_fiscais
  FOR ALL TO authenticated
  USING (public.meu_perfil() IN ('faturamento', 'controladoria'))
  WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));

CREATE POLICY "Admin escreve apropriacoes notas fiscais"
  ON public.apropriacoes_notas_fiscais
  FOR ALL TO authenticated
  USING (public.meu_perfil() = 'admin')
  WITH CHECK (public.meu_perfil() = 'admin');
