import React, { useState } from 'react';
import { CondonalLogo } from './CondonalLogo';
import { PerfilUsuario } from '../types';
import { PROFILES } from '../data/mockData';
import { X, ShieldCheck, ArrowRight, KeyRound } from 'lucide-react';

interface LoginPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: PerfilUsuario;
  onSelectProfileAndEnter: (p: PerfilUsuario) => void;
}

export const LoginPreviewModal: React.FC<LoginPreviewModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSelectProfileAndEnter,
}) => {
  const [selectedProfile, setSelectedProfile] = useState<PerfilUsuario>(currentProfile);
  const [simulatedPassword, setSimulatedPassword] = useState('••••••••••••');

  if (!isOpen) return null;

  const handleSimulateLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onSelectProfileAndEnter(selectedProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative my-8 text-slate-900 dark:text-slate-100">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Condonal Header Branding */}
        <div className="text-center space-y-3 mb-6">
          
          {/* Official Condonal Logo */}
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

        {/* Demo Notice Banner */}
        <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 mb-6 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold">
            <ShieldCheck className="w-4 h-4 text-[#FB6F08]" />
            <span>Portal de Acesso Institucional</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Ambiente exclusivo para colaboradores do <strong>Grupo Condonal</strong>. Selecione o perfil desejado para simular o acesso com diferentes permissões.
          </p>
        </div>

        {/* Simulated Login Form */}
        <form onSubmit={handleSimulateLogin} className="space-y-4 text-xs">
          
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1.5 flex items-center justify-between">
              <span>Selecione o Perfil de Acesso</span>
              <span className="text-[10px] text-slate-400 font-normal">Simulação Interna</span>
            </label>

            <div className="space-y-2">
              {PROFILES.map((p) => {
                const isSelected = p.id === selectedProfile;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProfile(p.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-[#FB6F08] text-slate-900 dark:text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-3 h-3 rounded-full ${isSelected ? 'bg-[#FB6F08]' : 'bg-slate-300 dark:bg-slate-700'}`} />
                      <div>
                        <span className="font-bold block text-xs">{p.nome}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{p.cargo}</span>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 text-[10px] font-semibold rounded ${p.corBadge}`}>
                      {p.id.toUpperCase()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
              Senha Institucional (Simulada)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="password"
                value={simulatedPassword}
                onChange={(e) => setSimulatedPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 bg-[#FB6F08] hover:bg-[#e05f00] text-white font-bold rounded-xl shadow transition flex items-center justify-center gap-2 text-sm active:scale-[0.99]"
          >
            <span>Acessar o Nexo Fiscal</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800/80 text-center text-[11px] text-slate-500 dark:text-slate-400">
          Nexo Fiscal — Sistema interno da Condonal
        </div>

      </div>
    </div>
  );
};
