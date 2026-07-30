-- Migration: 0003_regras_acesso_perfil.sql
-- Regras de acesso por perfil (Faturamento / Controladoria / Liderança).
-- Nomes de tabela conferem com o schema real: clientes, movimentacoes,
-- historico_eventos (não clientes_tomadores/movimentacoes_mensais/
-- historico_logs, que só existiam no arquivo local desatualizado).

CREATE OR REPLACE FUNCTION public.meu_perfil()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT perfil::text FROM public.perfis_acesso WHERE user_id = auth.uid();
$$;

-- Cadastro: empresas emissoras, clientes, contratos, linhas de serviço
CREATE POLICY "Escrita cadastro - fat/controladoria" ON public.empresas_emissoras
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Atualizacao cadastro - fat/controladoria" ON public.empresas_emissoras
  FOR UPDATE TO authenticated USING (public.meu_perfil() IN ('faturamento', 'controladoria'));

CREATE POLICY "Escrita clientes - fat/controladoria" ON public.clientes
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Atualizacao clientes - fat/controladoria" ON public.clientes
  FOR UPDATE TO authenticated USING (public.meu_perfil() IN ('faturamento', 'controladoria'));

CREATE POLICY "Escrita contratos - fat/controladoria" ON public.contratos
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Atualizacao contratos - fat/controladoria" ON public.contratos
  FOR UPDATE TO authenticated USING (public.meu_perfil() IN ('faturamento', 'controladoria'));

CREATE POLICY "Atualizacao linhas servico - fat/controladoria" ON public.linhas_servico_contrato
  FOR UPDATE TO authenticated USING (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Escrita linhas servico - fat/controladoria" ON public.linhas_servico_contrato
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));

-- Notas fiscais
CREATE POLICY "Escrita notas fiscais - fat/controladoria" ON public.notas_fiscais
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Atualizacao notas fiscais - fat/controladoria" ON public.notas_fiscais
  FOR UPDATE TO authenticated USING (public.meu_perfil() IN ('faturamento', 'controladoria'));

-- Itens de conciliação
CREATE POLICY "Escrita conciliacao - fat/controladoria" ON public.itens_conciliacao
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Atualizacao conciliacao - fat/controladoria" ON public.itens_conciliacao
  FOR UPDATE TO authenticated USING (public.meu_perfil() IN ('faturamento', 'controladoria'));

-- Movimentações
CREATE POLICY "Insercao movimentacoes - fat/controladoria" ON public.movimentacoes
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));
CREATE POLICY "Atualizacao movimentacoes - so controladoria" ON public.movimentacoes
  FOR UPDATE TO authenticated USING (public.meu_perfil() = 'controladoria');

-- Histórico de eventos
CREATE POLICY "Insercao historico - fat/controladoria" ON public.historico_eventos
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() IN ('faturamento', 'controladoria'));

-- Staging: leitura restrita à Controladoria
DROP POLICY IF EXISTS "Leitura staging gcin - so controladoria" ON public.staging_gcin_eventos;
DROP POLICY IF EXISTS "Leitura staging nfse - so controladoria" ON public.staging_nfse_portal;
DROP POLICY IF EXISTS "Leitura staging email - so controladoria" ON public.staging_email_avisos;
DROP POLICY IF EXISTS "leitura autenticada staging gcin" ON public.staging_gcin_eventos;
DROP POLICY IF EXISTS "leitura autenticada staging nfse" ON public.staging_nfse_portal;
DROP POLICY IF EXISTS "leitura autenticada staging email" ON public.staging_email_avisos;

CREATE POLICY "Leitura staging gcin - so controladoria" ON public.staging_gcin_eventos
  FOR SELECT TO authenticated USING (public.meu_perfil() = 'controladoria');
CREATE POLICY "Leitura staging nfse - so controladoria" ON public.staging_nfse_portal
  FOR SELECT TO authenticated USING (public.meu_perfil() = 'controladoria');
CREATE POLICY "Leitura staging email - so controladoria" ON public.staging_email_avisos
  FOR SELECT TO authenticated USING (public.meu_perfil() = 'controladoria');
