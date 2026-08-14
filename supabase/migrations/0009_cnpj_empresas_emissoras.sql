ALTER TABLE public.empresas_emissoras
  ADD COLUMN IF NOT EXISTS cnpj text;

ALTER TABLE public.empresas_emissoras
  DROP CONSTRAINT IF EXISTS empresas_emissoras_cnpj_formato_check;
ALTER TABLE public.empresas_emissoras
  ADD CONSTRAINT empresas_emissoras_cnpj_formato_check
  CHECK (cnpj IS NULL OR cnpj ~ '^[0-9]{14}$');

CREATE UNIQUE INDEX IF NOT EXISTS empresas_emissoras_cnpj_unique
  ON public.empresas_emissoras (cnpj)
  WHERE cnpj IS NOT NULL;

UPDATE public.empresas_emissoras SET nome = 'CONDONAL COMERCIO E SERVICOS LTDA', cnpj = '00227226000120' WHERE sigla = 'CONDONAL 20';
UPDATE public.empresas_emissoras SET nome = 'CEC SERVICOS E TERCEIRIZACAO DE MAO DE OBRA LTDA', cnpj = '36480428000126' WHERE sigla = 'VITAM 26';
UPDATE public.empresas_emissoras SET nome = 'CONDO PRESTADORA DE SERVICOS LTDA', cnpj = '01994040000169' WHERE sigla IN ('CONDO 69', 'CONDOS 69');
UPDATE public.empresas_emissoras SET nome = 'CONDO SERVICOS EM CONDOMINIOS LTDA', cnpj = '21549002000104' WHERE sigla = 'CONDO 04';
UPDATE public.empresas_emissoras SET nome = 'CONDOS PRESTACAO DE SERVICOS EM CONDOMINIOS LTDA', cnpj = '24334668000133' WHERE sigla = 'CONDOS 33';
UPDATE public.empresas_emissoras SET nome = 'RPL SEGURANCA PRIVADA LTDA', cnpj = '16697776000142' WHERE sigla = 'RPL';
UPDATE public.empresas_emissoras SET nome = 'SINGULAR FACILITIES SERVICES S.A', cnpj = '16707848000357' WHERE sigla = 'SINGULAR - ES';
UPDATE public.empresas_emissoras SET nome = 'VITAM I & SOLIDA SERVICOS E MANUTENCAO LTDA', cnpj = '35229374000168' WHERE sigla = 'VITAM 68';
UPDATE public.empresas_emissoras SET nome = 'VITAM & SOLIDA SERVICOS LTDA', cnpj = '57910954000159' WHERE sigla = 'VITAM 59';
UPDATE public.empresas_emissoras SET nome = 'VITAM SERVICOS E LOCACAO DE MAO DE OBRA LTDA', cnpj = '37764790000191' WHERE sigla = 'VITAM 91';
UPDATE public.empresas_emissoras SET nome = 'VITORIAGATTI SEGURANCA E VIGILANCIA LTDA', cnpj = '12094349000119' WHERE sigla IN ('VITORIAGATTI', 'VITORIA GATTI');
