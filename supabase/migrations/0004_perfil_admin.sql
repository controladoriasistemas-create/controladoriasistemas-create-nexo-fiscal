-- Migration: 0004_perfil_admin.sql
-- Perfil admin: acesso total, incluindo gerenciar perfis_acesso.
-- Nomes de tabela conferem com o schema real (ver nota em 0003).

ALTER TYPE perfil_usuario ADD VALUE IF NOT EXISTS 'admin';

CREATE POLICY "Admin le todos os perfis" ON public.perfis_acesso
  FOR SELECT TO authenticated USING (public.meu_perfil() = 'admin');
CREATE POLICY "Admin cria perfis" ON public.perfis_acesso
  FOR INSERT TO authenticated WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin atualiza perfis" ON public.perfis_acesso
  FOR UPDATE TO authenticated USING (public.meu_perfil() = 'admin');
CREATE POLICY "Admin remove perfis" ON public.perfis_acesso
  FOR DELETE TO authenticated USING (public.meu_perfil() = 'admin');

CREATE POLICY "Admin escreve empresas_emissoras" ON public.empresas_emissoras
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve clientes" ON public.clientes
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve contratos" ON public.contratos
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve linhas_servico_contrato" ON public.linhas_servico_contrato
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve notas_fiscais" ON public.notas_fiscais
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve movimentacoes" ON public.movimentacoes
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve itens_conciliacao" ON public.itens_conciliacao
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin escreve historico_eventos" ON public.historico_eventos
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');

CREATE POLICY "Admin acesso staging_gcin_eventos" ON public.staging_gcin_eventos
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin acesso staging_nfse_portal" ON public.staging_nfse_portal
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
CREATE POLICY "Admin acesso staging_email_avisos" ON public.staging_email_avisos
  FOR ALL TO authenticated USING (public.meu_perfil() = 'admin') WITH CHECK (public.meu_perfil() = 'admin');
