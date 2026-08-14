-- Corrige politicas duplicadas encontradas na auditoria do banco de producao.
-- Politicas permissivas do PostgreSQL sao combinadas com OR; portanto, as
-- politicas USING (true) anulavam a restricao de Controladoria nas stagings.

DROP POLICY IF EXISTS "Leitura autenticada staging gcin" ON public.staging_gcin_eventos;
DROP POLICY IF EXISTS "Leitura autenticada staging nfse" ON public.staging_nfse_portal;
DROP POLICY IF EXISTS "Leitura autenticada staging email" ON public.staging_email_avisos;

-- Remove duplicidades sem alterar o acesso efetivo pretendido.
DROP POLICY IF EXISTS "Leitura autenticada" ON public.linhas_servico_contrato;
DROP POLICY IF EXISTS "Leitura propria" ON public.perfis_acesso;

-- A tabela existe no banco real com RLS habilitado, mas sem politica alguma.
CREATE POLICY "Leitura autenticada itens conciliacao nfse"
  ON public.itens_conciliacao_nfse
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Escrita itens conciliacao nfse - fat/controladoria"
  ON public.itens_conciliacao_nfse
  FOR INSERT TO authenticated
  WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));

CREATE POLICY "Atualizacao itens conciliacao nfse - fat/controladoria"
  ON public.itens_conciliacao_nfse
  FOR UPDATE TO authenticated
  USING (public.meu_perfil() IN ('faturamento', 'controladoria'))
  WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));

CREATE POLICY "Admin escreve itens_conciliacao_nfse"
  ON public.itens_conciliacao_nfse
  FOR ALL TO authenticated
  USING (public.meu_perfil() = 'admin')
  WITH CHECK (public.meu_perfil() = 'admin');

-- SECURITY DEFINER e necessario para consultar perfis_acesso sem recursao de
-- RLS. Fixamos o search_path e retiramos a execucao anonima/publica.
CREATE OR REPLACE FUNCTION public.meu_perfil()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT perfil::text
  FROM public.perfis_acesso
  WHERE user_id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.meu_perfil() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.meu_perfil() FROM anon;
GRANT EXECUTE ON FUNCTION public.meu_perfil() TO authenticated;
