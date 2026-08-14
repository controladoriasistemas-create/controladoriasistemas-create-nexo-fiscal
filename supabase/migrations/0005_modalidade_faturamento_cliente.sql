-- Mantem no repositorio a migracao ja aplicada no projeto Supabase.
ALTER TABLE public.clientes
  ALTER COLUMN cnpj DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS modalidade_faturamento text NOT NULL DEFAULT 'nfse';

ALTER TABLE public.clientes
  DROP CONSTRAINT IF EXISTS clientes_modalidade_faturamento_check;

ALTER TABLE public.clientes
  ADD CONSTRAINT clientes_modalidade_faturamento_check
  CHECK (modalidade_faturamento IN ('nfse', 'recibo'));

DROP INDEX IF EXISTS public.clientes_cnpj_key;

CREATE UNIQUE INDEX IF NOT EXISTS clientes_cnpj_unique_quando_preenchido
  ON public.clientes (cnpj)
  WHERE cnpj IS NOT NULL;
