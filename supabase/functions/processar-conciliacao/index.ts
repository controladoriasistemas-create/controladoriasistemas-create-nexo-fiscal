// supabase/functions/processar-conciliacao/index.ts
//
// Roda o motor de conciliação sobre os dados já gravados nas tabelas
// staging_gcin_eventos / staging_nfse_portal / staging_email_avisos +
// clientes/contratos/movimentações já sincronizados, e grava o resultado
// em itens_conciliacao.
//
// STATUS ATUAL: esqueleto. Ainda não faz nenhuma chamada real.
// Passos para ativar de verdade:
//   1. supabase functions deploy processar-conciliacao
//   2. Agendar via pg_cron para rodar após os syncs de GCin/NFS-e/E-mail
//   3. Trocar o TODO abaixo pela leitura real das tabelas via supabase-js
//      e pela chamada ao motor de conciliação (src/backend/conciliacaoEngine.ts)

// @ts-nocheck
import { serve } from 'https://deno.land/std@0.203.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const { competencia } = await req.json().catch(() => ({ competencia: null }));
  if (!competencia) {
    return new Response(JSON.stringify({ erro: 'informe { "competencia": "MM/YYYY" }' }), { status: 400 });
  }

  // TODO (quando os syncs estiverem ativos):
  // 1. const { data: clientes } = await supabase.from('clientes_tomadores').select('*');
  // 2. const { data: contratos } = await supabase.from('contratos').select('*').eq('situacao', 'ativo');
  // 3. const { data: movimentacoes } = await supabase.from('movimentacoes_mensais').select('*').eq('competencia_efeito', competencia);
  // 4. const { data: notasPortal } = await supabase.from('staging_nfse_portal').select('*').eq('competencia', competencia).eq('processado', false);
  // 5. const { data: avisosEmail } = await supabase.from('staging_email_avisos').select('*').eq('competencia_extraida', competencia).eq('processado', false);
  // 6. rodar o motor de conciliação com esses dados
  // 7. await supabase.from('itens_conciliacao').upsert(itens);
  // 8. marcar staging_* correspondentes como processado = true

  return new Response(
    JSON.stringify({ status: 'esqueleto — nenhuma integração real ativa ainda', competencia }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
