// supabase/functions/sync-nfse/index.ts
//
// Esqueleto do job de consulta às NFS-e nos portais de Vitória e Vila Velha.
// Cada prefeitura tem seu próprio webservice (geralmente SOAP/XML no padrão
// ABRASF, com certificado digital A1 do CNPJ emissor).
//
// Quando os acessos forem levantados com a TI/prefeitura:
//   1. Guardar o certificado digital em local seguro (Supabase Vault ou
//      variável de ambiente base64 + senha em secret separado).
//   2. Montar o envelope SOAP de consulta por período/prestador.
//   3. Gravar cada NFS-e retornada em staging_nfse_portal (payload_bruto
//      com o XML original), processado = false.

// @ts-nocheck
import { serve } from 'https://deno.land/std@0.203.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { municipio } = await req.json().catch(() => ({ municipio: null }));

  const webserviceUrl =
    municipio === 'Vitória' ? Deno.env.get('NFSE_VITORIA_URL') : Deno.env.get('NFSE_VILA_VELHA_URL');

  if (!webserviceUrl) {
    return new Response(
      JSON.stringify({ status: 'não configurado', detalhe: `Webservice de ${municipio} ainda não configurado.` }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  // TODO: montar requisição SOAP/REST específica do convênio de cada prefeitura
  // TODO: await supabase.from('staging_nfse_portal').insert({...})

  return new Response(JSON.stringify({ status: 'ok (placeholder)', municipio }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
