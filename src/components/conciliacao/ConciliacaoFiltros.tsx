import React from 'react';
import { Filter, Search, RotateCcw, CheckSquare, Square, Building2, User, FileText, MapPin, Scale } from 'lucide-react';
import { 
  FiltrosConciliacao, 
  EmpresaEmissora, 
  ClienteTomador, 
  Contrato, 
  LinhaServicoContrato, 
  SituacaoConciliacao 
} from '../../types';

interface ConciliacaoFiltrosProps {
  filtros: FiltrosConciliacao;
  competencias: string[];
  empresas: EmpresaEmissora[];
  clientes: ClienteTomador[];
  contratos: Contrato[];
  linhasServico: LinhaServicoContrato[];
  onFiltrosChange: (newFiltros: FiltrosConciliacao) => void;
  onLimparFiltros: () => void;
}

const SITUACOES_OPTIONS: SituacaoConciliacao[] = [
  'Conciliado',
  'Pendente de emissão',
  'Divergente',
  'Não vinculado',
  'Tratado',
];

export const ConciliacaoFiltros: React.FC<ConciliacaoFiltrosProps> = ({
  filtros,
  competencias,
  empresas,
  clientes,
  contratos,
  linhasServico,
  onFiltrosChange,
  onLimparFiltros,
}) => {
  const handleChange = (field: keyof FiltrosConciliacao, value: any) => {
    onFiltrosChange({
      ...filtros,
      [field]: value,
    });
  };

  const hasActiveFilters = 
    filtros.competencia !== '07/2026' ||
    filtros.empresaId !== 'todas' ||
    filtros.clienteId !== 'todos' ||
    filtros.cnpj !== '' ||
    filtros.contratoId !== 'todos' ||
    filtros.linhaServicoId !== 'todas' ||
    filtros.municipio !== 'todos' ||
    filtros.situacao !== 'todas' ||
    filtros.responsavel !== '' ||
    filtros.somenteDivergentes ||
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
            placeholder="Buscar por cliente, CNPJ, número de NFS-e, contrato ou serviço..."
            value={filtros.busca}
            onChange={(e) => handleChange('busca', e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 rounded-xl text-[#101828] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          />
        </div>

        {/* Somente Divergências Toggle Checkbox & Clear Button */}
        <div className="flex items-center gap-3">
          <label 
            onClick={() => handleChange('somenteDivergentes', !filtros.somenteDivergentes)}
            className="flex items-center gap-2 px-3 py-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-xs font-bold text-rose-800 dark:text-rose-300 cursor-pointer select-none hover:bg-rose-100 dark:hover:bg-rose-900/60 transition"
          >
            {filtros.somenteDivergentes ? (
              <CheckSquare className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            ) : (
              <Square className="w-4 h-4 text-rose-400" />
            )}
            <span>Somente com Divergência</span>
          </label>

          {hasActiveFilters && (
            <button
              onClick={onLimparFiltros}
              className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-[#FB6F08] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar Filtros
            </button>
          )}
        </div>

      </div>

      {/* Grid of Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[#DDE3EA] dark:border-slate-800/80">
        
        {/* 1. Competência */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Competência
          </label>
          <select
            value={filtros.competencia}
            onChange={(e) => handleChange('competencia', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todas">Todas as Competências</option>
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
            value={filtros.empresaId}
            onChange={(e) => handleChange('empresaId', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todas">Todas as Empresas</option>
            {empresas.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.sigla}</option>
            ))}
          </select>
        </div>

        {/* 3. Cliente Tomador */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Cliente Tomador
          </label>
          <select
            value={filtros.clienteId}
            onChange={(e) => handleChange('clienteId', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todos">Todos os Clientes</option>
            {clientes.map((cli) => (
              <option key={cli.id} value={cli.id}>{cli.nome}</option>
            ))}
          </select>
        </div>

        {/* 4. CNPJ */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            CNPJ
          </label>
          <input
            type="text"
            placeholder="Digitar CNPJ..."
            value={filtros.cnpj}
            onChange={(e) => handleChange('cnpj', e.target.value)}
            className="w-full text-xs font-mono font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          />
        </div>

        {/* 5. Situação da Conciliação */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Situação
          </label>
          <select
            value={filtros.situacao}
            onChange={(e) => handleChange('situacao', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todas">Todas as Situações</option>
            {SITUACOES_OPTIONS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Second Row of Filter Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        
        {/* Contrato */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Contrato
          </label>
          <select
            value={filtros.contratoId}
            onChange={(e) => handleChange('contratoId', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todos">Todos os Contratos</option>
            {contratos.map((ct) => (
              <option key={ct.id} value={ct.id}>{ct.codigoContrato} - {ct.clienteNome}</option>
            ))}
          </select>
        </div>

        {/* Linha de Serviço */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Linha de Serviço
          </label>
          <select
            value={filtros.linhaServicoId}
            onChange={(e) => handleChange('linhaServicoId', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todas">Todas as Linhas de Serviço</option>
            {linhasServico.map((ls) => (
              <option key={ls.id} value={ls.id}>{ls.tipoServico.toUpperCase()} - {ls.descricao}</option>
            ))}
          </select>
        </div>

        {/* Município Emissor */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Município Emissor
          </label>
          <select
            value={filtros.municipio}
            onChange={(e) => handleChange('municipio', e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          >
            <option value="todos">Todos os Municípios</option>
            <option value="Vitória">Vitória</option>
            <option value="Vila Velha">Vila Velha</option>
          </select>
        </div>

        {/* Responsável */}
        <div>
          <label className="block text-[10px] font-bold text-[#526175] dark:text-slate-400 uppercase tracking-wider mb-1">
            Responsável
          </label>
          <input
            type="text"
            placeholder="Nome do analista..."
            value={filtros.responsavel}
            onChange={(e) => handleChange('responsavel', e.target.value)}
            className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          />
        </div>

      </div>

    </div>
  );
};
