-- Migration: 0002_staging_linhas_perfis.sql
-- Complementa 0001_init.sql: tabelas de staging (dados crus das integrações),
-- detalhamento de contrato por linha de serviço e vínculo usuário -> perfil.

-- ---------------------------------------------------------------------------
-- Linhas de serviço do contrato (detalhamento, ex: mão de obra + portaria
-- no mesmo contrato, cada uma com seu valor e retenções)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.linhas_servico_contrato (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contrato_id UUID NOT NULL REFERENCES public.contratos(id) ON DELETE CASCADE,
    tipo_servico VARCHAR(50) NOT NULL,
    descricao TEXT NOT NULL,
    unidade VARCHAR(50) NOT NULL,
    quantidade NUMERIC(12,2) NOT NULL DEFAULT 1,
    valor_unitario NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    valor_mensal NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    municipio_emissor VARCHAR(100) NOT NULL,
    codigo_servico_municipal VARCHAR(50),
    item_lista_servicos VARCHAR(50),
    retencoes_indicacao JSONB NOT NULL DEFAULT '{}'::jsonb,
    centro_custo VARCHAR(100),
    situacao VARCHAR(20) NOT NULL DEFAULT 'ativa',
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Perfis de acesso (Faturamento / Controladoria / Liderança)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.perfis_acesso (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(255) NOT NULL,
    perfil VARCHAR(20) NOT NULL CHECK (perfil IN ('faturamento', 'controladoria', 'lideranca')),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- STAGING: dados crus recebidos de cada fonte, antes da conciliação.
-- Nunca editadas manualmente; só lidas/gravadas pelos jobs de sincronização.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.staging_gcin_eventos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tipo_evento VARCHAR(50) NOT NULL, -- 'contrato' | 'movimentacao' | 'cliente' | 'imposto' | 'sindicato'
    codigo_gcin VARCHAR(100),
    payload JSONB NOT NULL,
    recebido_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processado BOOLEAN NOT NULL DEFAULT FALSE,
    processado_em TIMESTAMP WITH TIME ZONE,
    erro TEXT
);

CREATE TABLE IF NOT EXISTS public.staging_nfse_portal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio VARCHAR(100) NOT NULL,
    numero_nfse VARCHAR(50),
    cnpj_prestador VARCHAR(18),
    cnpj_tomador VARCHAR(18),
    competencia VARCHAR(7),
    data_emissao DATE,
    valor_bruto NUMERIC(15,2),
    valor_liquido NUMERIC(15,2),
    retencoes JSONB,
    status_nfse VARCHAR(30),
    payload_bruto JSONB NOT NULL,
    recebido_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processado BOOLEAN NOT NULL DEFAULT FALSE,
    processado_em TIMESTAMP WITH TIME ZONE,
    erro TEXT
);

CREATE TABLE IF NOT EXISTS public.staging_email_avisos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    remetente VARCHAR(255),
    assunto TEXT,
    recebido_em_caixa TIMESTAMP WITH TIME ZONE,
    cnpj_extraido VARCHAR(18),
    numero_nfse_extraido VARCHAR(50),
    valor_extraido NUMERIC(15,2),
    competencia_extraida VARCHAR(7),
    anexo_nome VARCHAR(255),
    corpo_email TEXT,
    payload_bruto JSONB,
    confianca_extracao VARCHAR(10), -- 'Alta' | 'Média' | 'Baixa'
    recebido_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processado BOOLEAN NOT NULL DEFAULT FALSE,
    processado_em TIMESTAMP WITH TIME ZONE,
    erro TEXT
);

CREATE INDEX IF NOT EXISTS idx_staging_gcin_processado ON public.staging_gcin_eventos(processado);
CREATE INDEX IF NOT EXISTS idx_staging_nfse_processado ON public.staging_nfse_portal(processado);
CREATE INDEX IF NOT EXISTS idx_staging_email_processado ON public.staging_email_avisos(processado);

ALTER TABLE public.linhas_servico_contrato ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfis_acesso ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staging_gcin_eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staging_nfse_portal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staging_email_avisos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura autenticada" ON public.linhas_servico_contrato FOR SELECT TO authenticated USING (true);
CREATE POLICY "Leitura propria" ON public.perfis_acesso FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Leitura autenticada staging gcin" ON public.staging_gcin_eventos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Leitura autenticada staging nfse" ON public.staging_nfse_portal FOR SELECT TO authenticated USING (true);
CREATE POLICY "Leitura autenticada staging email" ON public.staging_email_avisos FOR SELECT TO authenticated USING (true);
