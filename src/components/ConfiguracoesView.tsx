import React, { useState } from 'react';
import { EmpresaEmissora, PerfilUsuario } from '../types';
import { PROFILES } from '../data/profiles';
import { useTheme, ThemePreference } from '../context/ThemeContext';
import { 
  Settings, 
  Target, 
  Building2, 
  UserCheck, 
  Sun, 
  Moon, 
  Monitor, 
  Check, 
  Sliders, 
  Bell, 
  Database, 
  Info,
  Layers,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface ConfiguracoesViewProps {
  metaOperacional: number;
  onMetaOperacionalChange: (val: number) => void;
  empresas: EmpresaEmissora[];
  currentProfile: PerfilUsuario;
  onProfileChange: (p: PerfilUsuario) => void;
}

export const ConfiguracoesView: React.FC<ConfiguracoesViewProps> = ({
  metaOperacional,
  onMetaOperacionalChange,
  empresas,
  currentProfile,
  onProfileChange,
}) => {
  const { themePreference, setThemePreference } = useTheme();

  // Display preference local state
  const [itensPorPagina, setItensPorPagina] = useState<number>(25);
  const [notificarDivergencias, setNotificarDivergencias] = useState<boolean>(true);
  const [notificarMetaAbaixo, setNotificarMetaAbaixo] = useState<boolean>(true);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800/60 rounded-xl text-blue-600 dark:text-blue-400">
              <Settings className="w-5 h-5" />
            </div>
            <span>Configurações do Sistema</span>
          </h1>
          <p className="text-xs text-[#526175] dark:text-slate-400 mt-1">
            Personalização de aparência, preferências de faturamento, alertas de governança e parâmetros do Nexo Fiscal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 rounded-xl text-xs font-bold">
            Versão de Protótipo
          </span>
        </div>
      </div>

      {/* 1. SECTION: Preferências de Aparência (Theme Selector) */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-[#FB6F08]" />
            <div>
              <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Preferências de aparência</h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">
                Escolha o tema visual do Nexo Fiscal para melhor conforto de leitura durante a rotina de faturamento.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Option 1: Claro */}
          <div
            onClick={() => setThemePreference('light')}
            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between space-y-3 ${
              themePreference === 'light'
                ? 'border-[#FB6F08] bg-orange-50/30 dark:bg-orange-950/20 shadow-xs'
                : 'border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-bold text-xs text-[#101828] dark:text-slate-100">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Claro</span>
                </div>
                {themePreference === 'light' && (
                  <span className="p-1 bg-[#FB6F08] text-white rounded-full">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* Mini UI Preview Claro */}
              <div className="bg-[#F4F6F8] border border-[#DDE3EA] rounded-xl p-2.5 space-y-2 pointer-events-none select-none">
                <div className="flex items-center justify-between bg-white border border-[#DDE3EA] p-2 rounded-lg">
                  <div className="w-12 h-2.5 bg-[#101828] rounded" />
                  <div className="w-4 h-4 bg-[#FB6F08] rounded-full" />
                </div>
                <div className="bg-white border border-[#DDE3EA] p-2 rounded-lg space-y-1">
                  <div className="w-20 h-2 bg-slate-400 rounded" />
                  <div className="w-12 h-1.5 bg-slate-300 rounded" />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#526175] dark:text-slate-400">
              Fundo claro de alto contraste, ideal para ambientes muito iluminados.
            </p>
          </div>

          {/* Option 2: Escuro */}
          <div
            onClick={() => setThemePreference('dark')}
            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between space-y-3 ${
              themePreference === 'dark'
                ? 'border-[#FB6F08] bg-slate-900 dark:bg-slate-900/90 shadow-xs'
                : 'border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-bold text-xs text-[#101828] dark:text-slate-100">
                  <Moon className="w-4 h-4 text-blue-400" />
                  <span>Escuro</span>
                </div>
                {themePreference === 'dark' && (
                  <span className="p-1 bg-[#FB6F08] text-white rounded-full">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* Mini UI Preview Escuro */}
              <div className="bg-[#0a101d] border border-slate-800 rounded-xl p-2.5 space-y-2 pointer-events-none select-none">
                <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2 rounded-lg">
                  <div className="w-12 h-2.5 bg-white rounded" />
                  <div className="w-4 h-4 bg-[#FB6F08] rounded-full" />
                </div>
                <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg space-y-1">
                  <div className="w-20 h-2 bg-slate-500 rounded" />
                  <div className="w-12 h-1.5 bg-slate-600 rounded" />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#526175] dark:text-slate-400">
              Fundo azul-marinho profundo Condonal, reduz o cansaço visual.
            </p>
          </div>

          {/* Option 3: Dispositivo */}
          <div
            onClick={() => setThemePreference('system')}
            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between space-y-3 ${
              themePreference === 'system'
                ? 'border-[#FB6F08] bg-orange-50/20 dark:bg-slate-900/80 shadow-xs'
                : 'border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-bold text-xs text-[#101828] dark:text-slate-100">
                  <Monitor className="w-4 h-4 text-emerald-500" />
                  <span>Usar configuração do dispositivo</span>
                </div>
                {themePreference === 'system' && (
                  <span className="p-1 bg-[#FB6F08] text-white rounded-full">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* Mini UI Preview Split */}
              <div className="bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 space-y-2 pointer-events-none select-none">
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="bg-white p-2 rounded-lg border border-[#DDE3EA]">
                    <div className="w-8 h-2 bg-[#101828] rounded mb-1" />
                    <div className="w-5 h-1 bg-slate-400 rounded" />
                  </div>
                  <div className="bg-[#0a101d] p-2 rounded-lg border border-slate-800">
                    <div className="w-8 h-2 bg-white rounded mb-1" />
                    <div className="w-5 h-1 bg-slate-500 rounded" />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#526175] dark:text-slate-400">
              Sincroniza automaticamente com o tema do seu sistema operacional.
            </p>
          </div>

        </div>
      </div>

      {/* 2. SECTION: Meta Operacional & Preferências de Exibição */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Meta Operacional Target Adjustment */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
            <Target className="w-5 h-5 text-emerald-500" />
            <div>
              <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Meta de Cobertura das Fontes</h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">Percentual mínimo de NFS-e emitidas sobre o previsto</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#101828] dark:text-slate-300 font-semibold">Meta Atual Definida:</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{metaOperacional}%</span>
            </div>

            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={metaOperacional}
              onChange={(e) => onMetaOperacionalChange(Number(e.target.value))}
              className="w-full accent-[#FB6F08] cursor-pointer"
            />

            <div className="flex justify-between text-[10px] text-[#526175] font-semibold">
              <span>50%</span>
              <span>85% (Padrão Condonal)</span>
              <span>100%</span>
            </div>

            <p className="text-[11px] text-[#526175] dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-[#DDE3EA] dark:border-slate-800">
              A meta operacional indica o percentual mínimo de notas fiscais que devem estar devidamente emitidas e conciliadas dentro da competência.
            </p>
          </div>
        </div>

        {/* Preferências de Exibição */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
            <Sliders className="w-5 h-5 text-blue-500" />
            <div>
              <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Preferências de exibição</h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">Ajuste de tabelas, densidade de informações e valores</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-semibold mb-1">
                Registros por página nas tabelas:
              </label>
              <select
                value={itensPorPagina}
                onChange={(e) => setItensPorPagina(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-200 font-semibold focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
              >
                <option value={10}>10 registros por página</option>
                <option value={25}>25 registros por página (Padrão)</option>
                <option value={50}>50 registros por página</option>
              </select>
            </div>

            <div className="pt-2 border-t border-[#DDE3EA] dark:border-slate-800/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[#101828] dark:text-slate-300 font-medium">Formato de CNPJ com máscara ativa (00.000.000/0000-00):</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Ativado</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#101828] dark:text-slate-300 font-medium">Alinhamento tabular monetário à direita:</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Ativado</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3. SECTION: Perfil & Governança */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
          <UserCheck className="w-5 h-5 text-blue-500" />
          <div>
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Perfis de Acesso & Escopo Operacional</h2>
            <p className="text-xs text-[#526175] dark:text-slate-400">Alternar perspectiva simulada de trabalho no protótipo</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROFILES.map((p) => {
            const isActive = p.id === currentProfile;
            return (
              <div
                key={p.id}
                onClick={() => onProfileChange(p.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 shadow-xs'
                    : 'border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#101828] dark:text-slate-100">{p.nome}</span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-lg ${p.corBadge}`}>
                    {p.cargo}
                  </span>
                </div>
                <p className="text-[11px] text-[#526175] dark:text-slate-400 leading-relaxed">{p.descricao}</p>
                {isActive && (
                  <div className="mt-3 text-[10px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Perfil ativo no momento</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. SECTION: Empresas Emissoras */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
          <Building2 className="w-5 h-5 text-sky-500" />
          <div>
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Empresas Emissoras Cadastradas</h2>
            <p className="text-xs text-[#526175] dark:text-slate-400">Unidades emissoras de NFS-e da Condonal</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {empresas.map((emp) => (
            <div key={emp.id} className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#101828] dark:text-slate-100">{emp.nome}</span>
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: emp.corTag }} />
              </div>
              <p className="text-[#526175] dark:text-slate-400">Sigla: <strong className="text-[#101828] dark:text-slate-200">{emp.sigla}</strong></p>
              <p className="text-[#526175] dark:text-slate-400">Município Sede: <strong className="text-[#101828] dark:text-slate-200">{emp.municipioSede}</strong></p>
              <p className="text-[#526175] dark:text-slate-400 text-[11px]">Inscrição Municipal: {emp.codigoInscricaoMunicipal}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. SECTION: Integrações Futuras & Informações do Sistema */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Integrações Futuras */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
            <Database className="w-5 h-5 text-emerald-500" />
            <div>
              <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Integrações Futuras</h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">Sistemas corporativos e prefeituras em mapeamento</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-[#101828] dark:text-slate-200">Base Contratual</span>
                <p className="text-[11px] text-[#526175] dark:text-slate-400">Sincronização de contratos e movimentações mensais</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                Fonte Oficial Ativa (Consulta)
              </span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-[#101828] dark:text-slate-200">Prefeituras de Atuação</span>
                <p className="text-[11px] text-[#526175] dark:text-slate-400">Captura e consulta via WebService / NFS-e ABRASF</p>
              </div>
              <span className="bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Planejado (Futuro)
              </span>
            </div>
          </div>
        </div>

        {/* Informações do Sistema */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
            <Info className="w-5 h-5 text-[#FB6F08]" />
            <div>
              <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100">Informações do sistema</h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">Identificação corporativa do protótipo</p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-orange-50/50 dark:bg-slate-900/80 border border-orange-200 dark:border-slate-800 rounded-2xl space-y-1">
              <p className="font-bold text-[#FB6F08] text-sm">Nexo Fiscal — Sistema interno da Condonal</p>
              <p className="text-[#101828] dark:text-slate-300 font-medium">Versão de protótipo</p>
              <p className="text-[11px] text-[#526175] dark:text-slate-400 mt-2">
                Este ambiente opera exclusivamente com dados fictícios locais para simulação de faturamento, conciliação e retenções tributárias.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
