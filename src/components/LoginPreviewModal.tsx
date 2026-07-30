import React, { useState } from 'react';
import { CondonalLogo } from './CondonalLogo';
import { PerfilUsuario } from '../types';
import { getSupabase, supabaseConfigurado } from '../lib/supabaseClient';
import { X, ShieldCheck, ArrowRight, KeyRound, Mail, AlertCircle } from 'lucide-react';

interface LoginPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  podeFechar: boolean; // false quando não há sessão ainda (login obrigatório)
  onLoginSucesso: (perfil: PerfilUsuario, nome: string) => void;
}

export const LoginPreviewModal: React.FC<LoginPreviewModalProps> = ({
  isOpen,
  onClose,
  podeFechar,
  onLoginSucesso,
}) => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!supabaseConfigurado) {
      setErro('Supabase não configurado neste ambiente. Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.');
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setErro('Não foi possível conectar ao Supabase.');
      return;
    }

    setCarregando(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (authError || !authData.user) {
        setErro('E-mail ou senha inválidos.');
        return;
      }

      const { data: perfilRow, error: perfilError } = await supabase
        .from('perfis_acesso')
        .select('perfil, nome, ativo')
        .eq('user_id', authData.user.id)
        .maybeSingle();

      if (perfilError || !perfilRow || !perfilRow.ativo) {
        await supabase.auth.signOut();
        setErro('Usuário sem perfil de acesso ativo. Contate o administrador do sistema.');
        return;
      }

      onLoginSucesso(perfilRow.perfil as PerfilUsuario, perfilRow.nome);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative my-8 text-slate-900 dark:text-slate-100">

        {podeFechar && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="text-center space-y-3 mb-6">
          <div className="flex justify-center py-2 bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-800/80">
            <CondonalLogo height={48} />
          </div>
          <div className="pt-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FB6F08] bg-[#FB6F08]/10 px-3 py-1 rounded-full border border-[#FB6F08]/30 inline-block mb-1">
              Empresa Proprietária: Condonal
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              NEXO FISCAL
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Sistema interno de gestão fiscal
            </p>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 mb-6 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold">
            <ShieldCheck className="w-4 h-4 text-[#FB6F08]" />
            <span>Portal de Acesso Institucional</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Ambiente exclusivo para colaboradores do <strong>Grupo Condonal</strong>. Seu perfil de acesso é definido pelo administrador do sistema.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">E-mail institucional</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
                placeholder="seu.email@condonal.com.br"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Senha</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>
          </div>

          {erro && (
            <div className="flex items-start gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{erro}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full mt-2 py-3 bg-[#FB6F08] hover:bg-[#e05f00] text-white font-bold rounded-xl shadow transition flex items-center justify-center gap-2 text-sm active:scale-[0.99] disabled:opacity-60"
          >
            <span>{carregando ? 'Entrando...' : 'Acessar o Nexo Fiscal'}</span>
            {!carregando && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800/80 text-center text-[11px] text-slate-500 dark:text-slate-400">
          Nexo Fiscal — Sistema interno da Condonal
        </div>
      </div>
    </div>
  );
};
