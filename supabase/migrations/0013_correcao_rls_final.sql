-- ============================================================================
-- Migration: 0013_correcao_rls_final.sql
-- Data: 14/08/2026 (auditoria de seguranca do handoff)
--
-- Fecha os buracos de RLS identificados na auditoria:
--   1. Politicas permissivas "FOR ALL ... USING (true)" de 0001 anulavam as
--      restricoes por perfil de 0003 (Postgres combina politicas com OR).
--   2. RLS nunca habilitado nas tabelas do schema REAL (clientes, movimentacoes,
--      historico_eventos, itens_conciliacao_nfse) — as politicas de 0003/0004
--      eram inertes nessas tabelas.
--   3. Sem politica de leitura proprio em perfis_acesso (login do App.tsx quebra
--      para nao-admin apos 0006).
--   4. Tabelas de cadastro sem politica de SELECT para autenticados (leitura
--      ficaria vazia com RLS habilitado).
--
-- Segura para rodar mesmo se alguma politica nao existir (IF EXISTS).
-- NAO deve ser aplicada as cegas: rode antes a introspeccao de pg_policies e
-- information_schema para conferir o estado real (ver HANDOFF Fase 0.3).
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 1) Garante RLS habilitado nas tabelas que o app/importacao usam.
--    (ENABLE e idempotente; necessario para tabelas reais nunca cobertas.)
-- ---------------------------------------------------------------------------
ALTER TABLE public.empresas_emissoras          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contratos                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.linhas_servico_contrato     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notas_fiscais               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_conciliacao           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_conciliacao_nfse      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimentacoes               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_eventos           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfis_acesso               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staging_gcin_eventos        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staging_nfse_portal         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staging_email_avisos        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lotes_importacao            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.linhas_importacao           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apropriacoes_notas_fiscais  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.componentes_movimentacao    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.versoes_contratuais         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.valores_esperados_contrato  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fontes_nfse                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lotes_captura_nfse          ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 2) Remove as politicas permissivas de 0001 que permitiam qualquer acao a
--    qualquer usuario autenticado em notas_fiscais e itens_conciliacao.
--    (SELECT continua liberado pelas politicas de leitura de 0001.)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Acesso escrita itens_conciliacao" ON public.itens_conciliacao;
DROP POLICY IF EXISTS "Acesso escrita notas_fiscais"     ON public.notas_fiscais;

-- ---------------------------------------------------------------------------
-- 3) Restaura a leitura do proprio perfil (necessaria para o login no App.tsx,
--    que consulta perfis_acesso por user_id). Nao afeta as politicas de admin.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Leitura propria" ON public.perfis_acesso;
DROP POLICY IF EXISTS "Leitura propria perfil" ON public.perfis_acesso;

CREATE POLICY "Leitura propria perfil"
  ON public.perfis_acesso
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 4) Leitura de cadastro para todos os autenticados (Lideranca e somente
--    leitura; escrita continua restrita por perfil via 0003/0004).
-- ---------------------------------------------------------------------------
CREATE POLICY "Leitura autenticada clientes"
  ON public.clientes
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Leitura autenticada contratos"
  ON public.contratos
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Leitura autenticada empresas emissoras"
  ON public.empresas_emissoras
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Leitura autenticada linhas servico contrato"
  ON public.linhas_servico_contrato
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Leitura autenticada movimentacoes"
  ON public.movimentacoes
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Leitura autenticada historico eventos"
  ON public.historico_eventos
  FOR SELECT TO authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- 5) Garante que staging so seja lida pela Controladoria/Admin (reforca a
--    intencao de 0003, caso o banco ainda tenha politica antiga com OR).
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Leitura autenticada staging gcin"  ON public.staging_gcin_eventos;
DROP POLICY IF EXISTS "Leitura autenticada staging nfse"  ON public.staging_nfse_portal;
DROP POLICY IF EXISTS "Leitura autenticada staging email" ON public.staging_email_avisos;

COMMIT;
