-- Migration: 0001_init.sql
-- Description: Schema inicial baseado no modelo de dados oficial do app (src/types.ts)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela: empresas_emissoras
CREATE TABLE IF NOT EXISTS public.empresas_emissoras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(255) NOT NULL,
    sigla VARCHAR(50) NOT NULL,
    municipio_sede VARCHAR(100) NOT NULL,
    codigo_inscricao_municipal VARCHAR(50),
    cor_tag VARCHAR(50),
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: clientes_tomadores
CREATE TABLE IF NOT EXISTS public.clientes_tomadores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255),
    cnpj VARCHAR(18) NOT NULL UNIQUE,
    codigo_gcin VARCHAR(50) NOT NULL,
    endereco TEXT,
    municipio VARCHAR(100),
    uf VARCHAR(2),
    email_financeiro VARCHAR(255),
    responsavel_financeiro VARCHAR(255),
    telefone VARCHAR(50),
    tipo_servico_padrao VARCHAR(50),
    situacao VARCHAR(20) DEFAULT 'ativo',
    ativo BOOLEAN DEFAULT TRUE,
    observacoes TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: contratos
CREATE TABLE IF NOT EXISTS public.contratos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo_contrato VARCHAR(100) NOT NULL,
    cliente_id UUID REFERENCES public.clientes_tomadores(id) ON DELETE CASCADE,
    cliente_nome VARCHAR(255) NOT NULL,
    empresa_emissora_id UUID REFERENCES public.empresas_emissoras(id),
    empresa_emissora_nome VARCHAR(255),
    tipo_servico VARCHAR(50) NOT NULL,
    valor_mensal_previsto NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    dia_vencimento INT DEFAULT 10,
    municipio_emissor VARCHAR(100),
    data_inicial DATE,
    data_final DATE,
    renovacao VARCHAR(50) DEFAULT 'Automática',
    indice_reajuste VARCHAR(50) DEFAULT 'IPCA',
    situacao VARCHAR(20) DEFAULT 'ativo',
    origem VARCHAR(50) DEFAULT 'GCin',
    ativo BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: itens_conciliacao
CREATE TABLE IF NOT EXISTS public.itens_conciliacao (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competencia VARCHAR(7) NOT NULL, -- MM/YYYY
    cliente_id UUID REFERENCES public.clientes_tomadores(id) ON DELETE SET NULL,
    cliente_nome VARCHAR(255) NOT NULL,
    cnpj_tomador VARCHAR(18) NOT NULL,
    empresa_emissora_id UUID REFERENCES public.empresas_emissoras(id) ON DELETE SET NULL,
    empresa_emissora_nome VARCHAR(255) NOT NULL,
    contrato_id UUID REFERENCES public.contratos(id) ON DELETE SET NULL,
    codigo_contrato VARCHAR(100) NOT NULL,
    linha_servico_id VARCHAR(100),
    linha_servico_descricao TEXT NOT NULL,
    tipo_servico VARCHAR(50) NOT NULL,
    municipio_emissor VARCHAR(100) NOT NULL,
    valor_contratual_base NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    movimentacoes_ajustes NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    detalhe_movimentacoes TEXT,
    valor_previsto_ajustado NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    numeros_nfse TEXT[] DEFAULT '{}',
    data_emissao DATE,
    valor_bruto_emitido_total NUMERIC(15, 2) DEFAULT 0.00,
    valor_liquido_emitido_total NUMERIC(15, 2) DEFAULT 0.00,
    diferenca NUMERIC(15, 2) DEFAULT 0.00,
    situacao VARCHAR(50) NOT NULL DEFAULT 'Pendente de emissão',
    motivo_divergencia VARCHAR(100) DEFAULT 'Nenhum',
    responsavel VARCHAR(100),
    justificativa TEXT,
    origem_gcin VARCHAR(100) DEFAULT 'GCin',
    data_sync_gcin VARCHAR(50),
    origem_portal VARCHAR(100),
    data_consulta_portal VARCHAR(50),
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: notas_fiscais
CREATE TABLE IF NOT EXISTS public.notas_fiscais (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_nf VARCHAR(50) NOT NULL,
    empresa_emissora_id UUID REFERENCES public.empresas_emissoras(id),
    empresa_emissora_nome VARCHAR(255) NOT NULL,
    cliente_id UUID REFERENCES public.clientes_tomadores(id),
    cliente_nome VARCHAR(255) NOT NULL,
    cnpj_tomador VARCHAR(18) NOT NULL,
    competencia VARCHAR(7) NOT NULL,
    data_emissao DATE,
    municipio_emissor VARCHAR(100) NOT NULL,
    tipo_servico VARCHAR(50) NOT NULL,
    valor_previsto NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    valor_bruto NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    valor_liquido NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'previsto',
    observacoes TEXT,
    divergente BOOLEAN DEFAULT FALSE,
    divergencia_motivo TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: movimentacoes_mensais
CREATE TABLE IF NOT EXISTS public.movimentacoes_mensais (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID REFERENCES public.clientes_tomadores(id),
    cliente_nome VARCHAR(255) NOT NULL,
    contrato_id UUID REFERENCES public.contratos(id),
    codigo_contrato VARCHAR(100) NOT NULL,
    competencia_efeito VARCHAR(7) NOT NULL,
    tipo_movimentacao VARCHAR(50) NOT NULL,
    linha_servico_id VARCHAR(100),
    valor_anterior NUMERIC(15, 2) DEFAULT 0.00,
    valor_alteracao NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    novo_valor NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    carater VARCHAR(20) NOT NULL CHECK (carater IN ('Fixo', 'Eventual')),
    origem VARCHAR(50) NOT NULL,
    motivo TEXT NOT NULL,
    responsavel VARCHAR(100) NOT NULL,
    data_registro TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status_integracao VARCHAR(50) DEFAULT 'Sincronizado',
    status VARCHAR(30) DEFAULT 'pendente',
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: historico_logs
CREATE TABLE IF NOT EXISTS public.historico_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID,
    perfil VARCHAR(50) NOT NULL,
    usuario_nome VARCHAR(100) NOT NULL,
    acao VARCHAR(100) NOT NULL,
    detalhes TEXT,
    data_hora TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_comp ON public.itens_conciliacao(competencia);
CREATE INDEX IF NOT EXISTS idx_itens_conciliacao_sit ON public.itens_conciliacao(situacao);
CREATE INDEX IF NOT EXISTS idx_notas_fiscais_comp ON public.notas_fiscais(competencia);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_comp ON public.movimentacoes_mensais(competencia_efeito);

-- Row Level Security
ALTER TABLE public.empresas_emissoras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes_tomadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contratos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_conciliacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notas_fiscais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimentacoes_mensais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_logs ENABLE ROW LEVEL SECURITY;

-- Permissões Padrão para Usuários Autenticados
CREATE POLICY "Acesso leitura itens_conciliacao" ON public.itens_conciliacao FOR SELECT TO authenticated USING (true);
CREATE POLICY "Acesso escrita itens_conciliacao" ON public.itens_conciliacao FOR ALL TO authenticated USING (true);

CREATE POLICY "Acesso leitura notas_fiscais" ON public.notas_fiscais FOR SELECT TO authenticated USING (true);
CREATE POLICY "Acesso escrita notas_fiscais" ON public.notas_fiscais FOR ALL TO authenticated USING (true);
