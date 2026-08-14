-- ============================================================================
-- Introspeccao do schema real do Supabase (Fase 0.3 do HANDOFF)
-- Projeto: mamrpsfttbrnzztnnagy
-- Data: 14/08/2026
--
-- Rode este bloco inteiro no SQL Editor do Supabase (Dashboard -> SQL).
-- Ele NAO altera nada: apenas consulta information_schema, pg_catalog e RLS.
-- O resultado permite comparar o banco real com as migrations 0001-0013 e
-- validar a migration 0013 (correcao de RLS) antes de aplica-la.
-- ============================================================================

-- 1) TABELAS DO SCHEMA PUBLIC + STATUS DE RLS --------------------------------
SELECT
  t.relname                          AS tabela,
  t.relrowsecurity                   AS rls_habilitado,
  t.relforcerowsecurity              AS rls_force,
  pg_size_pretty(pg_relation_size(t.oid)) AS tamanho
FROM pg_class t
JOIN pg_namespace n ON n.oid = t.relnamespace
WHERE n.nspname = 'public'
  AND t.relkind IN ('r', 'p')
ORDER BY t.relname;

-- 2) TODAS AS POLITICAS RLS (tabela, operacao, roles, expressoes) ------------
SELECT
  p.schemaname,
  p.tablename,
  p.policyname,
  p.cmd                        AS operacao,   -- ALL/SELECT/INSERT/UPDATE/DELETE
  p.roles,
  p.qual                       AS using_expr,
  p.with_check                 AS with_check_expr
FROM pg_policies p
ORDER BY p.tablename, p.cmd, p.policyname;

-- 3) GRANTS POR ROLE (anon e authenticated) ---------------------------------
SELECT
  grantee,
  table_schema,
  table_name,
  string_agg(privilege_type, ', ' ORDER BY privilege_type) AS privilegios
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
GROUP BY grantee, table_schema, table_name
ORDER BY table_name, grantee;

-- 4) EXISTENCIA E SEGURANCA DA FUNCAO meu_perfil() ---------------------------
SELECT
  p.proname,
  p.prosecdef                                AS security_definer,
  p.proconfig                                AS search_path_config,
  pg_get_function_arguments(p.oid)           AS argumentos,
  pg_get_function_result(p.oid)              AS retorno,
  pg_get_functiondef(p.oid)                  AS definicao
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname = 'meu_perfil';

-- 5) TIPOS ENUM / COMPOSITE CRIADOS NO BANCO ---------------------------------
SELECT
  t.typname AS tipo,
  string_agg(e.enumlabel, ', ' ORDER BY e.enumsortorder) AS valores
FROM pg_type t
JOIN pg_namespace n ON n.oid = t.typnamespace
LEFT JOIN pg_enum e ON e.enumtypid = t.oid
WHERE n.nspname = 'public' AND t.typtype = 'e'
GROUP BY t.typname
ORDER BY t.typname;

-- 6) SCHEMAS EXISTENTES (verificar nexo_integracao) --------------------------
SELECT n.nspname AS schema, n.nspacl AS acl
FROM pg_namespace n
WHERE n.nspname NOT IN ('pg_catalog', 'information_schema', 'pg_toast', 'pg_temp_1', 'pg_toast_temp_1')
ORDER BY n.nspname;

-- 7) TABELAS FORA DO PUBLIC (ex.: nexo_integracao.documentos_nfse) -----------
SELECT
  n.nspname AS schema,
  c.relname AS tabela,
  c.relrowsecurity AS rls_habilitado
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname NOT IN ('public', 'pg_catalog', 'information_schema', 'auth', 'storage', 'extensions', 'supabase_migrations')
  AND c.relkind IN ('r', 'p')
ORDER BY n.nspname, c.relname;

-- 8) CONTAGENS DA BASE REAL (confirmar 455/516/11/0) -------------------------
SELECT 'clientes' AS entidade, count(*) AS total FROM public.clientes
UNION ALL SELECT 'contratos', count(*) FROM public.contratos
UNION ALL SELECT 'empresas_emissoras', count(*) FROM public.empresas_emissoras
UNION ALL SELECT 'notas_fiscais', count(*) FROM public.notas_fiscais
UNION ALL SELECT 'movimentacoes', count(*) FROM public.movimentacoes
UNION ALL SELECT 'linhas_servico_contrato', count(*) FROM public.linhas_servico_contrato
UNION ALL SELECT 'perfis_acesso', count(*) FROM public.perfis_acesso
UNION ALL SELECT 'lotes_importacao', count(*) FROM public.lotes_importacao
UNION ALL SELECT 'linhas_importacao', count(*) FROM public.linhas_importacao;

-- 9) NOTAS FISCAIS: colunas de competencia/fonte existem? --------------------
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'notas_fiscais'
ORDER BY ordinal_position;

-- 10) MIGRATIONS APLICADAS (versoes do supabase_migrations) ------------------
SELECT version, name, applied_at
FROM supabase_migrations.schema_migrations
ORDER BY version;

-- 11) INDICES SEM UTILIZACAO (candidatos a remocao, somente diagnostico) -----
SELECT
  s.schemaname,
  s.relname AS tabela,
  s.indexrelname AS indice,
  s.idx_scan AS scans,
  pg_relation_size(s.indexrelid) AS bytes
FROM pg_stat_user_indexes s
WHERE s.schemaname = 'public'
ORDER BY s.idx_scan, s.relname;
