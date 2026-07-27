import React from 'react';
import { PerfilUsuario } from '../types';
import { PROFILES } from '../data/mockData';
import { CondonalLogo } from './CondonalLogo';
import { useTheme } from '../context/ThemeContext';
import { 
  PlusCircle, 
  UserCheck, 
  Calendar,
  Search,
  Bell,
  Lock,
  Sun,
  Moon
} from 'lucide-react';

interface HeaderProps {
  currentProfile: PerfilUsuario;
  onProfileChange: (p: PerfilUsuario) => void;
  competenciaSelecionada: string;
  onCompetenciaChange: (c: string) => void;
  todasCompetencias: string[];
  pendingCount: number;
  divergenteCount: number;
  onOpenNovaNF: () => void;
  onNavigatePendencias: () => void;
  onOpenLoginPreview: () => void;
  searchTerm: string;
  onSearchChange: (s: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  onProfileChange,
  competenciaSelecionada,
  onCompetenciaChange,
  todasCompetencias,
  pendingCount,
  divergenteCount,
  onOpenNovaNF,
  onNavigatePendencias,
  onOpenLoginPreview,
  searchTerm,
  onSearchChange,
}) => {
  const { effectiveTheme, toggleTheme } = useTheme();
  const activeProfileObj = PROFILES.find((p) => p.id === currentProfile) || PROFILES[0];

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#0c1322] border-b border-[#DDE3EA] dark:border-slate-800 text-[#101828] dark:text-white shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4 py-2">
          
          {/* Logo & Brand Name */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Condonal SVG Official Logo with transparent background and breathing room */}
            <div className="flex items-center shrink-0 pr-1 py-1">
              <CondonalLogo height={38} />
            </div>

            <div className="border-l border-[#DDE3EA] dark:border-slate-800/80 pl-3.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg sm:text-xl tracking-tight text-[#101828] dark:text-white">Nexo Fiscal</span>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-[#FB6F08]/15 text-[#FB6F08] border border-[#FB6F08]/30 rounded-full">
                  Condonal
                </span>
              </div>
              <p className="text-xs text-[#526175] dark:text-slate-400 font-medium hidden sm:block">
                Gestão de faturamento e NFS-e
              </p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="hidden md:flex items-center flex-1 max-w-xs relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#526175] dark:text-slate-400" />
            <input
              type="text"
              placeholder="Buscar NFS-e, cliente, CNPJ..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900/90 border border-[#DDE3EA] dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#101828] dark:text-slate-200 placeholder-[#526175] dark:placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#FB6F08] focus:border-[#FB6F08] transition"
            />
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            
            {/* Competence Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="text-[#526175] dark:text-slate-400 hidden lg:inline font-medium">Competência:</span>
              <select
                value={competenciaSelecionada}
                onChange={(e) => onCompetenciaChange(e.target.value)}
                className="bg-transparent text-[#101828] dark:text-slate-200 font-semibold focus:outline-none cursor-pointer pr-1"
              >
                <option value="todas" className="bg-white dark:bg-slate-900 text-[#101828] dark:text-slate-200">Todas</option>
                {todasCompetencias.map((comp) => (
                  <option key={comp} value={comp} className="bg-white dark:bg-slate-900 text-[#101828] dark:text-slate-200">
                    {comp} {comp === '07/2026' ? '(Atual)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-[#DDE3EA] dark:border-slate-800 text-[#101828] dark:text-slate-300 hover:text-black dark:hover:text-white rounded-xl text-xs transition"
              title={`Alternar para tema ${effectiveTheme === 'dark' ? 'Claro' : 'Escuro'}`}
              aria-label="Alternar Tema"
            >
              {effectiveTheme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-blue-600" />
              )}
            </button>

            {/* Login Screen Preview Button */}
            <button
              onClick={onOpenLoginPreview}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-[#DDE3EA] dark:border-slate-800 text-[#101828] dark:text-slate-200 rounded-xl text-xs font-semibold transition group"
              title="Prévia da Tela de Acesso / Login Condonal"
            >
              <Lock className="w-3.5 h-3.5 text-[#FB6F08] group-hover:scale-110 transition-transform" />
              <span className="hidden xl:inline">Tela de Acesso</span>
            </button>

            {/* Profile Perspective Switcher */}
            <div className="hidden lg:flex items-center bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl p-0.5">
              {PROFILES.map((p) => {
                const isActive = p.id === currentProfile;
                return (
                  <button
                    key={p.id}
                    onClick={() => onProfileChange(p.id)}
                    title={p.descricao}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-[#526175] dark:text-slate-400 hover:text-[#101828] dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <UserCheck className="w-3 h-3" />
                    <span>{p.nome}</span>
                  </button>
                );
              })}
            </div>

            {/* Notifications / Alerts Pill */}
            <button
              onClick={onNavigatePendencias}
              className="relative p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-[#DDE3EA] dark:border-slate-800 text-[#101828] dark:text-slate-300 transition group"
              title="Ir para Pendências e Divergências"
            >
              <Bell className="w-4 h-4 text-[#526175] dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition" />
              {(pendingCount > 0 || divergenteCount > 0) && (
                <span className={`absolute -top-1 -right-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                  divergenteCount > 0 ? 'bg-[#FB6F08] text-white font-bold animate-pulse' : 'bg-amber-500 text-slate-950'
                }`}>
                  {divergenteCount > 0 ? divergenteCount : pendingCount}
                </span>
              )}
            </button>

            {/* Action Button: Nova NFS-e */}
            <button
              onClick={onOpenNovaNF}
              className="flex items-center gap-1.5 bg-[#FB6F08] hover:bg-[#e05f00] text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs hover:shadow-md transition transform active:scale-95 shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Nova NFS-e</span>
            </button>

          </div>

        </div>
      </div>
      
      {/* Secondary Mobile Profile Bar */}
      <div className="lg:hidden bg-slate-100 dark:bg-slate-950 border-t border-[#DDE3EA] dark:border-slate-800/80 px-4 py-1.5 flex items-center justify-between text-xs">
        <span className="text-slate-400 flex items-center gap-1">
          <UserCheck className="w-3.5 h-3.5 text-blue-400" /> Perfil: <strong className="text-slate-200">{activeProfileObj.cargo}</strong>
        </span>
        <div className="flex gap-1">
          {PROFILES.map((p) => (
            <button
              key={p.id}
              onClick={() => onProfileChange(p.id)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                p.id === currentProfile ? 'bg-blue-600 text-white' : 'text-slate-400 bg-slate-800'
              }`}
            >
              {p.nome}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
