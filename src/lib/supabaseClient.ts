// src/lib/supabaseClient.ts

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Fallback visual/estrutural quando variáveis de ambiente do Supabase não estão preenchidas
const env = (import.meta as unknown as { env: Record<string, string> }).env || {};
const SUPABASE_URL = env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

/**
 * Cliente Supabase inicializado de forma segura.
 * Pode operar com valores de fallback caso as credenciais reais ainda não tenham sido configuradas.
 */
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});

/**
 * Verifica se o Supabase possui credenciais reais configuradas.
 */
export function isSupabaseConfigured(): boolean {
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;

  return Boolean(
    url &&
    key &&
    url !== 'https://placeholder.supabase.co' &&
    key !== 'placeholder-anon-key'
  );
}

export const supabaseConfigurado = isSupabaseConfigured();

/**
 * Retorna o cliente Supabase configurado, ou null caso não esteja configurado.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return supabase;
}

/**
 * Helper para obter a sessão do usuário de forma segura.
 */
export async function getSessionSafely() {
  if (!isSupabaseConfigured()) {
    return { data: { session: null }, error: null };
  }
  try {
    return await supabase.auth.getSession();
  } catch (err) {
    console.warn('Erro ao obter sessão do Supabase:', err);
    return { data: { session: null }, error: err };
  }
}
