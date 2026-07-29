import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Scale, 
  BarChart3, 
  AlertTriangle, 
  Settings,
  Target,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  Briefcase,
  Map
} from 'lucide-react';
import { PerfilUsuario } from '../types';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  pendingCount: number;
  divergenteCount: number;
  metaOperacional: number;
  metaAtualAtingida: number;
  currentProfile?: PerfilUsuario;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingCount,
  divergenteCount,
  metaOperacional,
  metaAtualAtingida,
  currentProfile,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ...(!currentProfile || currentProfile === 'faturamento'
      ? [{ id: 'mapa-faturamento', label: 'Mapa de Faturamento', icon: Map }]
      : []),
    { id: 'emissoes', label: 'Emissões de NFS-e', icon: FileText },
    { id: 'clientes', label: 'Clientes e Contratos', icon: Users },
    { id: 'servicos-extras', label: 'Serviços Extras', icon: Briefcase },
    { id: 'conciliacao', label: 'Conciliação', icon: Scale },
    { id: 'analises', label: 'Análises', icon: BarChart3 },
    { 
      id: 'pendencias', 
      label: 'Pendências', 
      icon: AlertTriangle,
      badge: pendingCount + divergenteCount,
      badgeDivergente: divergenteCount > 0,
    },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  const metaAtingida = metaAtualAtingida >= metaOperacional;

  return (
    <aside
      className={`${
        isCollapsed ? 'w-full md:w-16' : 'w-full md:w-64'
      } bg-white dark:bg-[#0c1322] border-r border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between shrink-0 transition-all duration-300 relative z-10`}
    >
      
      {/* Navigation Top Section */}
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between px-2 py-1.5">
          {!isCollapsed && (
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#526175] dark:text-slate-500">
              Navegação
            </span>
          )}
          
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex items-center justify-center p-1.5 text-[#526175] hover:text-[#101828] dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={isCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
            aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
          >
            {isCollapsed ? <PanelLeft className="w-4 h-4 text-[#FB6F08]" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                } py-2.5 rounded-xl text-xs font-medium transition-all group relative ${
                  isActive
                    ? 'bg-orange-50/80 text-[#101828] dark:bg-blue-600 dark:text-white font-bold border-l-4 border-[#FB6F08] dark:border-l-0 shadow-xs'
                    : 'text-[#526175] dark:text-slate-300 hover:text-[#101828] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#FB6F08] dark:text-white'
                        : 'text-[#526175] group-hover:text-[#101828] dark:text-slate-400 dark:group-hover:text-slate-200'
                    }`}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>

                {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      item.badgeDivergente
                        ? 'bg-[#FB6F08] text-white animate-pulse'
                        : isActive
                        ? 'bg-[#FB6F08]/15 text-[#FB6F08] dark:bg-white dark:text-blue-900'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 dark:border dark:border-amber-800/50'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Badge when collapsed */}
                {isCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FB6F08] border-2 border-white dark:border-slate-900" />
                )}

                {/* Tooltip on hover when collapsed */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2.5 py-1 bg-[#101828] text-white dark:bg-slate-800 text-xs font-semibold rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition z-50 whitespace-nowrap">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Operational Target Gauge Widget in Sidebar */}
      {!isCollapsed ? (
        <div className="p-3.5 m-3 bg-slate-50 dark:bg-slate-900/80 border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Meta Operacional</span>
            </div>
            <span className="text-xs font-bold text-[#101828] dark:text-slate-100">{metaOperacional}%</span>
          </div>

          <p className="text-[10px] text-[#526175] dark:text-slate-400 leading-tight">
            NFS-e emitidas sobre o faturamento previsto do mês.
          </p>

          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                metaAtingida ? 'bg-emerald-500' : 'bg-[#FB6F08]'
              }`}
              style={{ width: `${Math.min(metaAtualAtingida, 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] font-semibold">
            <span className="text-[#526175] dark:text-slate-300">
              Realizado: <strong className="text-[#101828] dark:text-white">{metaAtualAtingida % 1 === 0 ? metaAtualAtingida.toFixed(0) : metaAtualAtingida.toFixed(1)}%</strong>
            </span>
            <span className={metaAtingida ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#FB6F08]'}>
              {metaAtingida ? 'Meta Atingida' : 'Abaixo da Meta'}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-2 m-2 flex justify-center" title={`Meta Operacional: ${metaAtualAtingida.toFixed(0)}% de ${metaOperacional}%`}>
          <div className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 flex items-center justify-center">
            <Target className={`w-4 h-4 ${metaAtingida ? 'text-emerald-500' : 'text-[#FB6F08]'}`} />
          </div>
        </div>
      )}

      {/* Footer Branding */}
      {!isCollapsed && (
        <div className="px-4 py-3 bg-slate-50 dark:bg-[#080d18] border-t border-[#DDE3EA] dark:border-slate-800/80 text-[10px] text-[#526175] dark:text-slate-400 font-medium">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#FB6F08] uppercase tracking-wider">
              Grupo Condonal
            </span>
            <span className="text-[#526175] dark:text-slate-400">Interno</span>
          </div>
        </div>
      )}

    </aside>
  );
};
