// supabase/functions/sync-gcin/index.ts
//
// Esqueleto do job de sincronização com o GCin.
// Quando a TI liberar o acesso:
//   1. supabase secrets set GCIN_BASE_URL=... GCIN_TOKEN=...
//   2. Implementar a chamada HTTP real para os endpoints de contratos/
//      movimentações/margens e impostos.
//   3. Gravar cada resposta crua em staging_gcin_eventos (payload jsonb),
//      processado = false.

// @ts-nocheck
import { serve } from 'https://deno.land/std@0.203.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (_req) => {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const gcinBaseUrl = Deno.env.get('GCIN_BASE_URL');
  if (!gcinBaseUrl) {
    return new Response(
      JSON.stringify({ status: 'não configurado', detalhe: 'GCIN_BASE_URL não definida — nada a fazer ainda.' }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  // TODO: const resp = await fetch(`${gcinBaseUrl}/contratos`, { headers: { Authorization: `Bearer ${Deno.env.get('GCIN_TOKEN')}` } });
  // TODO: await supabase.from('staging_gcin_eventos').insert({ tipo_evento: 'contrato', payload: await resp.json() });

  return new Response(JSON.stringify({ status: 'ok (placeholder)' }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
