import React from 'react';
import { Search, RotateCcw, CheckSquare, Square, Filter } from 'lucide-react';
import { FiltrosServicoExtra } from '../../types';

interface ServicosExtrasFiltrosProps {
  filtros: FiltrosServicoExtra;
  competencias: string[];
  empresas: string[];
  clientes: string[];
  onFiltrosChange: (newFiltros: FiltrosServicoExtra) => void;
  onLimparFiltros: () => void;
}

const TIPOS_OPTIONS = [
  'Posto adicional',
  'Cobertura de férias',
  'Evento',
  'Instalação',
  'Manutenção extraordinária',
  'Equipamento adicional',
  'Hora extra',
  'Material',
  'Outro',
];

const ORIGENS_OPTIONS = [
  'GCin',
  'E-mail',
  'XML da NFS-e',
  'Portal fiscal',
  'Cadastro manual',
];

const SITUACOES_OPTIONS = [
  'Aguardando validação',
  'Aguardando emissão',
  'Conciliado',
  'Divergente',
  'Tratado',
  'Descartado',
];

const CONFIANCA_OPTIONS = ['Alta', 'Média', 'Baixa'];

export const ServicosExtrasFiltros: React.FC<ServicosExtrasFiltrosProps> = ({
  filtros,
  competencias,
  empresas,
  clientes,
  onFiltrosChange,
  onLimparFiltros,
}) => {
  const handleChange = (field: keyof FiltrosServicoExtra, value: any) => {
    onFiltrosChange({
      ...filtros,
      [field]: value,
    });
  };

  const hasActiveFilters =
    filtros.competencia !== 'todos' ||
    filtros.empresaEmissora !== 'todos' ||
    filtros.cliente !== 'todos' ||
    filtros.tipoServicoExtra !== 'todos' ||
    filtros.origem !== 'todos' ||
    filtros.situacao !== 'todos' ||
    filtros.confianca !== 'todos' ||
    filtros.somenteDivergente ||
    filtros.busca !== '';

  return (
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 shadow-xs transition-colors space-y-4">
      
      {/* Top Search & Divergence Toggle Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por cliente, CNPJ, número de NFS-e, descrição do serviço ou origem..."
            value={filtros.busca}
            onChange={(e) => handleChange('busca', e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 rounded-xl text-[#101828] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          />
        </div>

        {/* Somente Divergência Toggle Checkbox & Clear Button */}
        <div className="flex items-center gap-3">
          <label 
            onClick={() => handleChange('somenteDivergente', !filtros.somenteDivergente)}
            className="flex items-center gap-2 px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-xs font-bold text-rose-800 dark:text-rose-300 cursor-pointer select-none hover:bg-rose-100 dark:hover:bg-rose-900/60 transition"
          >
            {filtros.somenteDivergente ? (
              <CheckSquare className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            ) : (
              <Square className="w-4 h-4 text-rose-400" />
            )}
            <span>Somente com Divergência</span>
          </label>

          {hasActiveFilters && (
            <button
              onClick={onLimparFiltros}
              className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-[#FB6F08] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar Filtros
            </button>
          )}
        </div>

      </div>

      {/* Grid of Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 pt-2 border-t border-[#DDE3EA] dark:border-slate-800/80">
        
        {/* 1. Competência */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Competência
          </label>
          <select
            value={filtros.competencia}
            onChange={(e) => handleChange('competencia', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todas</option>
            {competencias.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* 2. Empresa Emissora */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Empresa Emissora
          </label>
          <select
            value={filtros.empresaEmissora}
            onChange={(e) => handleChange('empresaEmissora', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todas</option>
            {empresas.map((emp) => (
              <option key={emp} value={emp}>{emp}</option>
            ))}
          </select>
        </div>

        {/* 3. Cliente */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Cliente
          </label>
          <select
            value={filtros.cliente}
            onChange={(e) => handleChange('cliente', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todos</option>
            {clientes.map((cli) => (
              <option key={cli} value={cli}>{cli}</option>
            ))}
          </select>
        </div>

        {/* 4. Tipo de Serviço Extra */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Tipo de Serviço
          </label>
          <select
            value={filtros.tipoServicoExtra}
            onChange={(e) => handleChange('tipoServicoExtra', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todos</option>
            {TIPOS_OPTIONS.map((tipo) => (
              <option key={tipo} value={tipo}>{tipo}</option>
            ))}
          </select>
        </div>

        {/* 5. Origem */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Origem
          </label>
          <select
            value={filtros.origem}
            onChange={(e) => handleChange('origem', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todas</option>
            {ORIGENS_OPTIONS.map((orig) => (
              <option key={orig} value={orig}>{orig}</option>
            ))}
          </select>
        </div>

        {/* 6. Situação */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Situação
          </label>
          <select
            value={filtros.situacao}
            onChange={(e) => handleChange('situacao', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todas</option>
            {SITUACOES_OPTIONS.map((sit) => (
              <option key={sit} value={sit}>{sit}</option>
            ))}
          </select>
        </div>

        {/* 7. Confiança */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Confiança
          </label>
          <select
            value={filtros.confianca}
            onChange={(e) => handleChange('confianca', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value="todos">Todas</option>
            {CONFIANCA_OPTIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

      </div>
    </div>
  );
};
