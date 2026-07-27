import React from 'react';
import { Scale, RefreshCw, Shield, UserCheck, BarChart2 } from 'lucide-react';
import { PerfilUsuario } from '../../types';
import { PROFILES } from '../../data/mockData';

interface ConciliacaoHeaderProps {
  competencia: string;
  currentProfile: PerfilUsuario;
  onProfileChange: (p: PerfilUsuario) => void;
  totalRegistros: number;
  totalDivergencias: number;
}

export const ConciliacaoHeader: React.FC<ConciliacaoHeaderProps> = ({
  competencia,
  currentProfile,
  onProfileChange,
  totalRegistros,
  totalDivergencias,
}) => {
  const profileInfo = PROFILES.find((p) => p.id === currentProfile);

  return (
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 shadow-xs transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Left Title & Badge */}
        <div>
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <span className="px-3 py-1 text-xs font-bold rounded-xl bg-[#FB6F08]/15 text-[#FB6F08] border border-[#FB6F08]/30 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" />
              Competência Ref: {competencia === 'todas' ? 'Todas' : competencia}
            </span>
            <span className="px-3 py-1 text-xs font-semibold rounded-xl bg-amber-50 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80">
              Dados simulados para validação do protótipo
            </span>
            <span className="px-3 py-1 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {totalRegistros} itens auditados
            </span>
            {totalDivergencias > 0 && (
              <span className="px-3 py-1 text-xs font-bold rounded-xl bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                {totalDivergencias} divergências abertas
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-[#FB6F08]" />
            Conciliação Fiscal
          </h1>
          <p className="text-xs text-[#526175] dark:text-slate-400 mt-1 max-w-3xl">
            Cruzamento automatizado entre <strong>Previsto no GCin × Emitido nos portais</strong> para conciliação física e financeira de NFS-e por competência.
          </p>
        </div>

        {/* Right Profile Selector Pill */}
        <div className="bg-slate-50 dark:bg-slate-900/90 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 dark:bg-blue-950/80 rounded-xl text-blue-600 dark:text-blue-400">
              {currentProfile === 'faturamento' && <UserCheck className="w-4 h-4" />}
              {currentProfile === 'controladoria' && <Shield className="w-4 h-4" />}
              {currentProfile === 'lideranca' && <BarChart2 className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-[#526175] dark:text-slate-400">
                Perfil de acesso
              </div>
              <div className="text-xs font-bold text-[#101828] dark:text-slate-200">
                {currentProfile === 'faturamento' ? 'Faturamento' : currentProfile === 'controladoria' ? 'Controladoria' : 'Liderança'}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {currentProfile === 'faturamento' && 'Pode vincular e analisar'}
                {currentProfile === 'controladoria' && 'Pode tratar e reabrir'}
                {currentProfile === 'lideranca' && 'Apenas consulta'}
              </div>
            </div>
          </div>

          <select
            value={currentProfile}
            onChange={(e) => onProfileChange(e.target.value as PerfilUsuario)}
            className="text-xs font-semibold bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="faturamento">Faturamento</option>
            <option value="controladoria">Controladoria</option>
            <option value="lideranca">Liderança</option>
          </select>
        </div>

      </div>
    </div>
  );
};
