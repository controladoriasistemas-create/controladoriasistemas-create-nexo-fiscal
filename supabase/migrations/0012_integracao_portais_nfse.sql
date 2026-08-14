-- Captura somente leitura de NFS-e. Credenciais e XML bruto ficam fora do schema exposto.

CREATE SCHEMA IF NOT EXISTS nexo_integracao;
REVOKE ALL ON SCHEMA nexo_integracao FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.fontes_nfse (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE,
  nome text NOT NULL,
  municipio_ibge text NOT NULL,
  padrao text NOT NULL CHECK (padrao IN ('abrasf_204_soap', 'nfse_nacional_adn')),
  endpoint_consulta text NOT NULL,
  ativo boolean NOT NULL DEFAULT false,
  requer_certificado boolean NOT NULL DEFAULT true,
  ultima_captura_em timestamptz,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.fontes_nfse
  (codigo, nome, municipio_ibge, padrao, endpoint_consulta, ativo, requer_certificado)
VALUES
  ('vila_velha_es', 'Prefeitura de Vila Velha', '3205200', 'abrasf_204_soap',
   'https://tributacao.vilavelha.es.gov.br/tbw/services/Abrasf24', false, true),
  ('vitoria_es', 'Prefeitura de Vitória / NFS-e Nacional', '3205309', 'nfse_nacional_adn',
   'https://adn.nfse.gov.br', false, true)
ON CONFLICT (codigo) DO UPDATE SET
  nome = EXCLUDED.nome,
  municipio_ibge = EXCLUDED.municipio_ibge,
  padrao = EXCLUDED.padrao,
  endpoint_consulta = EXCLUDED.endpoint_consulta,
  atualizado_em = now();

CREATE TABLE IF NOT EXISTS public.lotes_captura_nfse (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fonte_id uuid NOT NULL REFERENCES public.fontes_nfse(id) ON DELETE RESTRICT,
  empresa_emissora_id uuid REFERENCES public.empresas_emissoras(id) ON DELETE RESTRICT,
  periodo_inicio date NOT NULL,
  periodo_fim date NOT NULL,
  status text NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'processando', 'concluido', 'parcial', 'erro')),
  total_recebido integer NOT NULL DEFAULT 0 CHECK (total_recebido >= 0),
  total_novo integer NOT NULL DEFAULT 0 CHECK (total_novo >= 0),
  total_duplicado integer NOT NULL DEFAULT 0 CHECK (total_duplicado >= 0),
  total_revisao integer NOT NULL DEFAULT 0 CHECK (total_revisao >= 0),
  cursor_fonte text,
  erro_resumo text,
  iniciado_em timestamptz,
  concluido_em timestamptz,
  criado_em timestamptz NOT NULL DEFAULT now(),
  CHECK (periodo_fim >= periodo_inicio)
);

CREATE TABLE IF NOT EXISTS nexo_integracao.documentos_nfse (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lote_id uuid NOT NULL REFERENCES public.lotes_captura_nfse(id) ON DELETE RESTRICT,
  fonte_id uuid NOT NULL REFERENCES public.fontes_nfse(id) ON DELETE RESTRICT,
  identificador_fonte text NOT NULL,
  chave_acesso text,
  numero_nf text,
  cnpj_prestador text,
  cnpj_cpf_tomador text,
  data_emissao timestamptz,
  xml_original text NOT NULL,
  hash_documento text NOT NULL,
  status_processamento text NOT NULL DEFAULT 'recebido'
    CHECK (status_processamento IN ('recebido', 'normalizado', 'duplicado', 'revisar', 'erro')),
  nota_fiscal_id uuid REFERENCES public.notas_fiscais(id) ON DELETE SET NULL,
  erro_detalhe text,
  capturado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (fonte_id, identificador_fonte),
  UNIQUE (hash_documento)
);

CREATE INDEX IF NOT EXISTS lotes_captura_fonte_periodo_idx
  ON public.lotes_captura_nfse (fonte_id, periodo_inicio, periodo_fim);
CREATE INDEX IF NOT EXISTS lotes_captura_status_idx
  ON public.lotes_captura_nfse (status);
CREATE INDEX IF NOT EXISTS documentos_nfse_lote_idx
  ON nexo_integracao.documentos_nfse (lote_id);
CREATE INDEX IF NOT EXISTS documentos_nfse_tomador_idx
  ON nexo_integracao.documentos_nfse (cnpj_cpf_tomador);
CREATE INDEX IF NOT EXISTS documentos_nfse_emissao_idx
  ON nexo_integracao.documentos_nfse (data_emissao);

ALTER TABLE public.fontes_nfse ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lotes_captura_nfse ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Autenticados leem fontes nfse" ON public.fontes_nfse
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Controladoria le lotes captura nfse" ON public.lotes_captura_nfse
  FOR SELECT TO authenticated
  USING (public.meu_perfil() IN ('controladoria', 'admin'));
CREATE POLICY "Admin gerencia fontes nfse" ON public.fontes_nfse
  FOR ALL TO authenticated
  USING (public.meu_perfil() = 'admin')
  WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin gerencia lotes captura nfse" ON public.lotes_captura_nfse
  FOR ALL TO authenticated
  USING (public.meu_perfil() = 'admin')
  WITH CHECK (public.meu_perfil() = 'admin');

COMMENT ON TABLE nexo_integracao.documentos_nfse IS
  'XML fiscal bruto: acesso exclusivo ao backend/service role; nunca exposto ao navegador.';
