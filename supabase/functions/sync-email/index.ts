// supabase/functions/sync-email/index.ts
//
// Esqueleto do job de leitura da caixa de e-mail de avisos de emissão.
// Alternativas de acesso: API do Gmail/Microsoft Graph (OAuth) ou IMAP.
//
// Quando o acesso for definido:
//   1. Configurar OAuth/credenciais em secrets (nunca senha de e-mail em texto puro)
//   2. Buscar e-mails novos desde a última execução (guardar cursor/data)
//   3. Extrair CNPJ, número da NFS-e, valor e competência do corpo/anexo
//   4. Gravar em staging_email_avisos com confianca_extracao

// @ts-nocheck
import { serve } from 'https://deno.land/std@0.203.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (_req) => {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const emailProvider = Deno.env.get('EMAIL_PROVIDER'); // 'gmail' | 'outlook' | 'imap'
  if (!emailProvider) {
    return new Response(
      JSON.stringify({ status: 'não configurado', detalhe: 'EMAIL_PROVIDER não definido — nada a fazer ainda.' }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  // TODO: chamada real à API do provedor + parsing + insert em staging_email_avisos

  return new Response(JSON.stringify({ status: 'ok (placeholder)' }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
