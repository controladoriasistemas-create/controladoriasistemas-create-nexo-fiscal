import React from 'react';
import { Filter, Search, X, RotateCcw, AlertTriangle, AlertCircle, Sparkles } from 'lucide-react';
import { FiltrosMapa, SituacaoLinha, TipoServico } from './types';

interface MapaFiltrosProps {
  filtros: FiltrosMapa;
  onChange: (filtros: FiltrosMapa) => void;
  onReset: () => void;
  totalRegistros: number;
  registrosFiltrados: number;
  todasCompetencias: string[];
  empresasEmissoras: string[];
  municipiosEmissores: string[];
  clientesDisponiveis: string[];
  contratosDisponiveis: string[];
}

export const MapaFiltros: React.FC<MapaFiltrosProps> = ({
  filtros,
  onChange,
  onReset,
  totalRegistros,
  registrosFiltrados,
  todasCompetencias,
  empresasEmissoras,
  municipiosEmissores,
  clientesDisponiveis,
  contratosDisponiveis,
}) => {
  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filtros, buscaTextual: e.target.value });
  };

  const handleSelectChange = (field: keyof FiltrosMapa, value: string) => {
    onChange({ ...filtros, [field]: value });
  };

  const handleToggle = (field: 'somenteComPendencia' | 'somenteAlteradosAposValidacao') => {
    onChange({ ...filtros, [field]: !filtros[field] });
  };

  const situacoesDisponiveis: (SituacaoLinha | 'Todas')[] = [
    'Todas',
    'Em preparação',
    'Aguardando análise',
    'Com pendência',
    'Validado pelo Faturamento',
    'Fechado para emissão',
    'Alterado após validação',
    'Reaberto'
  ];

  const tiposServico: (TipoServico | 'Todos')[] = [
    'Todos',
    'mão de obra',
    'vigilância',
    'CFTV',
    'portaria',
    'administração'
  ];

  const hasActiveFilters = 
    filtros.competencia !== 'todas' && filtros.competencia !== '07/2026' ||
    filtros.empresaEmissora !== 'Todas' ||
    filtros.cliente !== 'Todos' ||
    filtros.contrato !== 'Todos' ||
    filtros.tipoServico !== 'Todos' ||
    filtros.municipioEmissor !== 'Todos' ||
    filtros.situacao !== 'Todas' ||
    filtros.somenteComPendencia ||
    filtros.somenteAlteradosAposValidacao ||
    filtros.buscaTextual !== '';

  return (
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-100 dark:bg-slate-800/80 text-[#101828] dark:text-slate-200 rounded-xl">
            <Filter className="w-4 h-4 text-[#FB6F08]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#101828] dark:text-slate-100">
              Filtros e Pesquisa Operacional
            </h3>
            <p className="text-xs text-[#526175] dark:text-slate-400">
              Filtre por competência, tomadores, contratos, situação operacional e alertas de auditoria.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#526175] dark:text-slate-300">
            Exibindo <strong className="text-[#101828] dark:text-white font-bold">{registrosFiltrados}</strong> de <strong className="text-[#101828] dark:text-white">{totalRegistros}</strong> linhas faturáveis
          </div>

          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="px-3 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
              title="Limpar todos os filtros aplicados"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar filtros</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Barra de Busca Textual Rápida e Botões de Ação Rápida */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filtros.buscaTextual}
            onChange={handleTextChange}
            placeholder="Busca textual por cliente, contrato, serviço ou município..."
            className="w-full pl-10 pr-9 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition"
          />
          {filtros.buscaTextual && (
            <button
              onClick={() => onChange({ ...filtros, buscaTextual: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleToggle('somenteComPendencia')}
            className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center gap-2 transition cursor-pointer ${
              filtros.somenteComPendencia
                ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-400 dark:border-amber-700 text-amber-900 dark:text-amber-200 shadow-2xs'
                : 'bg-slate-50 dark:bg-slate-900/60 border-[#DDE3EA] dark:border-slate-800 text-[#526175] dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${filtros.somenteComPendencia ? 'text-amber-600 dark:text-amber-400 animate-bounce' : 'text-slate-400'}`} />
            <span>Somente com pendência</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggle('somenteAlteradosAposValidacao')}
            className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center gap-2 transition cursor-pointer ${
              filtros.somenteAlteradosAposValidacao
                ? 'bg-purple-100 dark:bg-purple-950/80 border-purple-400 dark:border-purple-700 text-purple-900 dark:text-purple-200 shadow-2xs'
                : 'bg-slate-50 dark:bg-slate-900/60 border-[#DDE3EA] dark:border-slate-800 text-[#526175] dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <AlertCircle className={`w-3.5 h-3.5 ${filtros.somenteAlteradosAposValidacao ? 'text-purple-600 dark:text-purple-400 animate-pulse' : 'text-slate-400'}`} />
            <span>Alterados após validação</span>
          </button>
        </div>
      </div>

      {/* 2. Grid de Filtros Estruturais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
        
        {/* Competência */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Competência
          </label>
          <select
            value={filtros.competencia}
            onChange={(e) => handleSelectChange('competencia', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer"
          >
            <option value="todas">Todas as competências</option>
            {todasCompetencias.map((comp) => (
              <option key={comp} value={comp}>{comp}</option>
            ))}
          </select>
        </div>

        {/* Empresa Emissora */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Empresa Emissora
          </label>
          <select
            value={filtros.empresaEmissora}
            onChange={(e) => handleSelectChange('empresaEmissora', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer"
          >
            <option value="Todas">Todas as empresas</option>
            {empresasEmissoras.map((emp) => (
              <option key={emp} value={emp}>{emp}</option>
            ))}
          </select>
        </div>

        {/* Cliente */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Cliente / Tomador
          </label>
          <select
            value={filtros.cliente}
            onChange={(e) => handleSelectChange('cliente', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer truncate"
          >
            <option value="Todos">Todos os clientes ({clientesDisponiveis.length})</option>
            {clientesDisponiveis.map((cli) => (
              <option key={cli} value={cli}>{cli}</option>
            ))}
          </select>
        </div>

        {/* Contrato */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Contrato
          </label>
          <select
            value={filtros.contrato}
            onChange={(e) => handleSelectChange('contrato', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer"
          >
            <option value="Todos">Todos os contratos</option>
            {contratosDisponiveis.map((cont) => (
              <option key={cont} value={cont}>{cont}</option>
            ))}
          </select>
        </div>

        {/* Tipo de Serviço */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Tipo de Serviço
          </label>
          <select
            value={filtros.tipoServico}
            onChange={(e) => handleSelectChange('tipoServico', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer capitalize"
          >
            {tiposServico.map((tipo) => (
              <option key={tipo} value={tipo}>{tipo === 'Todos' ? 'Todos os tipos' : tipo}</option>
            ))}
          </select>
        </div>

        {/* Município Emissor */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Município Emissor
          </label>
          <select
            value={filtros.municipioEmissor}
            onChange={(e) => handleSelectChange('municipioEmissor', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer"
          >
            <option value="Todos">Todos os municípios</option>
            {municipiosEmissores.map((mun) => (
              <option key={mun} value={mun}>{mun}</option>
            ))}
          </select>
        </div>

        {/* Situação da Validação */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400">
            Situação da Validação Operacional
          </label>
          <select
            value={filtros.situacao}
            onChange={(e) => handleSelectChange('situacao', e.target.value)}
            className="w-full py-2 px-3 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] transition cursor-pointer"
          >
            {situacoesDisponiveis.map((sit) => (
              <option key={sit} value={sit}>{sit === 'Todas' ? 'Todas as situações de validação' : sit}</option>
            ))}
          </select>
        </div>

      </div>
    </div>
  );
};
