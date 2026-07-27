import React, { useState, useMemo } from 'react';
import { NotaFiscal, EmpresaEmissora, ClienteTomador, StatusNF, FiltrosNF, PerfilUsuario } from '../types';
import { formatCurrency, formatDate, formatCNPJ, calcularPercentualOperacional, STATUS_CONFIG, SERVICO_BADGE } from '../utils/formatters';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  X,
  RefreshCw,
  FileSpreadsheet,
  History,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  CheckCheck
} from 'lucide-react';

interface EmissoesViewProps {
  notasFiscais: NotaFiscal[];
  empresas: EmpresaEmissora[];
  clientes: ClienteTomador[];
  competencias: string[];
  filtros: FiltrosNF;
  currentProfile?: PerfilUsuario;
  onFiltrosChange: (f: FiltrosNF) => void;
  onOpenNovaNF: () => void;
  onSelectNF: (nf: NotaFiscal) => void;
  onUpdateStatusBatch?: (ids: string[], status: StatusNF) => void;
  onUpdateStatusSingle?: (id: string, status: StatusNF, motivoOuNota?: string) => void;
}

export const EmissoesView: React.FC<EmissoesViewProps> = ({
  notasFiscais,
  empresas,
  clientes,
  competencias,
  filtros,
  onFiltrosChange,
  onOpenNovaNF,
  onSelectNF,
  onUpdateStatusSingle,
}) => {
  // Local state for additional filter fields
  const [numeroNFFilter, setNumeroNFFilter] = useState('');
  const [cnpjFilter, setCnpjFilter] = useState('');
  const [dataInicioFilter] = useState('');
  const [dataFimFilter] = useState('');

  // Selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Sort state
  const [sortField, setSortField] = useState<keyof NotaFiscal>('competencia');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Quick action modals
  const [quickEmissionNF, setQuickEmissionNF] = useState<NotaFiscal | null>(null);
  const [quickEmissionNum, setQuickEmissionNum] = useState('');
  const [quickEmissionDate, setQuickEmissionDate] = useState(new Date().toISOString().split('T')[0]);

  const [quickDivergenceNF, setQuickDivergenceNF] = useState<NotaFiscal | null>(null);
  const [quickDivergenceMotivo, setQuickDivergenceMotivo] = useState('');

  const [quickTratadoNF, setQuickTratadoNF] = useState<NotaFiscal | null>(null);
  const [quickTratadoNota, setQuickTratadoNota] = useState('');

  const [historyNF, setHistoryNF] = useState<NotaFiscal | null>(null);

  // Export Modal State
  const [exportModalType, setExportModalType] = useState<'csv' | 'excel' | null>(null);

  // Base List & Metrics Calculation
  const listForMetrics = useMemo(() => {
    if (filtros.competencia !== 'todas') {
      return notasFiscais.filter((n) => n.competencia === filtros.competencia);
    }
    return notasFiscais;
  }, [notasFiscais, filtros.competencia]);

  const metrics = useMemo(() => {
    const totalPrevisto = listForMetrics.length;
    const aguardandoMedicao = listForMetrics.filter((n) => n.status === 'aguardando medição').length;
    const liberadas = listForMetrics.filter((n) => n.status === 'liberado para emissão').length;
    const emitidas = listForMetrics.filter((n) => n.status === 'emitido').length;
    const divergentes = listForMetrics.filter((n) => n.status === 'divergente' || n.divergente === true).length;
    const canceladas = listForMetrics.filter((n) => n.status === 'cancelado').length;

    const percentEmitido = calcularPercentualOperacional(emitidas, totalPrevisto);

    return {
      totalPrevisto,
      aguardandoMedicao,
      liberadas,
      emitidas,
      divergentes,
      canceladas,
      percentEmitido,
    };
  }, [listForMetrics]);

  // Filtering Logic
  const nfsFiltradas = useMemo(() => {
    return notasFiscais.filter((nf) => {
      if (filtros.competencia !== 'todas' && nf.competencia !== filtros.competencia) return false;
      if (filtros.empresaId !== 'todas' && nf.empresaEmissoraId !== filtros.empresaId) return false;
      if (filtros.clienteId !== 'todas' && nf.clienteId !== filtros.clienteId) return false;
      if (filtros.tipoServico !== 'todos' && nf.tipoServico !== filtros.tipoServico) return false;
      if (filtros.municipio !== 'todos' && nf.municipioEmissor !== filtros.municipio) return false;
      
      if (filtros.status !== 'todos') {
        if (filtros.status === 'divergente') {
          if (nf.status !== 'divergente' && !nf.divergente) return false;
        } else if (nf.status !== filtros.status) {
          return false;
        }
      }

      if (numeroNFFilter.trim() !== '') {
        if (!nf.numeroNF.toLowerCase().includes(numeroNFFilter.toLowerCase().trim())) return false;
      }

      if (cnpjFilter.trim() !== '') {
        const cleanF = cnpjFilter.replace(/\D/g, '');
        if (!nf.cnpjTomador.replace(/\D/g, '').includes(cleanF)) return false;
      }

      if (dataInicioFilter) {
        if (!nf.dataEmissao || nf.dataEmissao < dataInicioFilter) return false;
      }
      if (dataFimFilter) {
        if (!nf.dataEmissao || nf.dataEmissao > dataFimFilter) return false;
      }

      if (filtros.busca.trim() !== '') {
        const q = filtros.busca.toLowerCase().trim();
        const matchNum = nf.numeroNF.toLowerCase().includes(q);
        const matchCli = nf.clienteNome.toLowerCase().includes(q);
        const matchEmp = nf.empresaEmissoraNome.toLowerCase().includes(q);
        const matchCnpj = nf.cnpjTomador.includes(q);
        const matchObs = nf.observacoes.toLowerCase().includes(q);
        if (!matchNum && !matchCli && !matchEmp && !matchCnpj && !matchObs) return false;
      }

      return true;
    });
  }, [
    notasFiscais,
    filtros,
    numeroNFFilter,
    cnpjFilter,
    dataInicioFilter,
    dataFimFilter,
  ]);

  // Sorting Logic
  const nfsOrdenadas = useMemo(() => {
    return [...nfsFiltradas].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = (valB || '').toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [nfsFiltradas, sortField, sortDirection]);

  // Pagination Logic
  const totalPages = Math.ceil(nfsOrdenadas.length / pageSize) || 1;
  const currentNFs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return nfsOrdenadas.slice(start, start + pageSize);
  }, [nfsOrdenadas, currentPage, pageSize]);

  // Total Summary Amounts
  const totalBruto = nfsFiltradas.reduce((acc, curr) => acc + (curr.valorBruto || 0), 0);
  const totalRetencoes = nfsFiltradas.reduce((acc, curr) => acc + (curr.retencoes?.totalRetencoes || 0), 0);
  const totalLiquido = nfsFiltradas.reduce((acc, curr) => acc + (curr.valorLiquido || 0), 0);

  const handleSort = (field: keyof NotaFiscal) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleResetFilters = () => {
    onFiltrosChange({
      competencia: 'todas',
      empresaId: 'todas',
      clienteId: 'todas',
      tipoServico: 'todos',
      municipio: 'todos',
      status: 'todos',
      busca: '',
    });
    setNumeroNFFilter('');
    setCnpjFilter('');
    setCurrentPage(1);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === currentNFs.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentNFs.map((n) => n.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleConfirmQuickEmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEmissionNF || !quickEmissionNum.trim()) return;

    if (onUpdateStatusSingle) {
      onUpdateStatusSingle(quickEmissionNF.id, 'emitido', `NF nº ${quickEmissionNum} em ${formatDate(quickEmissionDate)}`);
    }
    setQuickEmissionNF(null);
    setQuickEmissionNum('');
  };

  const handleConfirmQuickDivergence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickDivergenceNF || !quickDivergenceMotivo.trim()) return;

    if (onUpdateStatusSingle) {
      onUpdateStatusSingle(quickDivergenceNF.id, 'divergente', quickDivergenceMotivo.trim());
    }
    setQuickDivergenceNF(null);
    setQuickDivergenceMotivo('');
  };

  const handleConfirmQuickTratado = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTratadoNF) return;

    if (onUpdateStatusSingle) {
      onUpdateStatusSingle(quickTratadoNF.id, 'tratado', quickTratadoNota.trim() || 'Inconsistência tratada com a controladoria.');
    }
    setQuickTratadoNF(null);
    setQuickTratadoNota('');
  };

  const handleDownloadExport = (type: 'csv' | 'excel') => {
    const separator = type === 'csv' ? ';' : '\t';
    const headers = [
      'Número NF',
      'Competência',
      'Empresa Emissora',
      'Cliente (Tomador)',
      'CNPJ Tomador',
      'Data Emissão',
      'Município',
      'Tipo de Serviço',
      'Valor Previsto (R$)',
      'Valor Bruto (R$)',
      'Retenções (R$)',
      'Valor Líquido (R$)',
      'Status',
      'Observações',
    ];

    const rows = nfsFiltradas.map((n) => [
      n.numeroNF || '',
      n.competencia,
      `"${n.empresaEmissoraNome}"`,
      `"${n.clienteNome}"`,
      formatCNPJ(n.cnpjTomador),
      formatDate(n.dataEmissao),
      n.municipioEmissor,
      n.tipoServico,
      (n.valorPrevisto || 0).toFixed(2),
      (n.valorBruto || 0).toFixed(2),
      (n.retencoes?.totalRetencoes || 0).toFixed(2),
      (n.valorLiquido || 0).toFixed(2),
      n.status,
      `"${(n.observacoes || '').replace(/"/g, '""')}"`,
    ]);

    const content = '\uFEFF' + [headers.join(separator), ...rows.map((r) => r.join(separator))].join('\n');
    const blob = new Blob([content], { type: type === 'csv' ? 'text/csv;charset=utf-8;' : 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Emissoes_NF_${filtros.competencia}_${Date.now()}.${type === 'csv' ? 'csv' : 'xls'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportModalType(null);
  };

  return (
    <div className="space-y-6 pb-12 text-slate-900 dark:text-slate-100">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 md:p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FB6F08] bg-[#FB6F08]/15 px-2.5 py-0.5 rounded-lg border border-[#FB6F08]/30">
              Gestão Fiscal
            </span>
            <span className="text-xs text-[#526175] dark:text-slate-400 font-medium">
              Faturamento Operacional
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#101828] dark:text-slate-100 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-500" />
            Emissões e Lançamentos de Notas Fiscais
          </h1>
          <p className="text-xs md:text-sm text-[#526175] dark:text-slate-400 mt-0.5">
            Acompanhamento e controle centralizado de NFs previstas, em medição, liberadas e emitidas.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          <button
            onClick={() => setExportModalType('csv')}
            className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#101828] dark:text-slate-200 border border-[#DDE3EA] dark:border-slate-800 text-xs font-semibold px-3 py-2 rounded-xl transition"
            title="Exportação CSV"
          >
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => setExportModalType('excel')}
            className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#101828] dark:text-slate-200 border border-[#DDE3EA] dark:border-slate-800 text-xs font-semibold px-3 py-2 rounded-xl transition"
            title="Exportação Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Excel</span>
          </button>

          <button
            onClick={onOpenNovaNF}
            className="flex items-center gap-1.5 bg-[#FB6F08] hover:bg-[#e05f00] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nova NF</span>
          </button>
        </div>
      </div>

      {/* Indicadores Superiores */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        
        {/* NFs Previstas */}
        <div
          onClick={() => onFiltrosChange({ ...filtros, status: 'todos' })}
          className={`p-3.5 rounded-2xl border cursor-pointer transition shadow-xs ${
            filtros.status === 'todos'
              ? 'bg-[#F4F6F8] dark:bg-slate-800 border-slate-400 dark:border-slate-500 ring-2 ring-[#FB6F08]/40'
              : 'bg-white dark:bg-[#0c1322] border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold uppercase block tracking-wider">NFs Previstas</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-[#101828] dark:text-slate-100 tabular-nums">{metrics.totalPrevisto}</span>
            <span className="text-[10px] text-[#526175] dark:text-slate-400">Total</span>
          </div>
        </div>

        {/* Aguardando Medição */}
        <div
          onClick={() => onFiltrosChange({ ...filtros, status: filtros.status === 'aguardando medição' ? 'todos' : 'aguardando medição' })}
          className={`p-3.5 rounded-2xl border cursor-pointer transition shadow-xs ${
            filtros.status === 'aguardando medição'
              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-500 ring-2 ring-amber-400/40'
              : 'bg-white dark:bg-[#0c1322] border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold uppercase block tracking-wider">Aguard. Medição</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-amber-700 dark:text-amber-300 tabular-nums">{metrics.aguardandoMedicao}</span>
            <span className="text-[10px] text-amber-600">NFs</span>
          </div>
        </div>

        {/* Liberadas para Emissão */}
        <div
          onClick={() => onFiltrosChange({ ...filtros, status: filtros.status === 'liberado para emissão' ? 'todos' : 'liberado para emissão' })}
          className={`p-3.5 rounded-2xl border cursor-pointer transition shadow-xs ${
            filtros.status === 'liberado para emissão'
              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-400 dark:border-blue-500 ring-2 ring-blue-400/40'
              : 'bg-white dark:bg-[#0c1322] border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] text-blue-700 dark:text-blue-400 font-bold uppercase block tracking-wider">Liberadas</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-blue-700 dark:text-blue-300 tabular-nums">{metrics.liberadas}</span>
            <span className="text-[10px] text-blue-600">NFs</span>
          </div>
        </div>

        {/* Emitidas */}
        <div
          onClick={() => onFiltrosChange({ ...filtros, status: filtros.status === 'emitido' ? 'todos' : 'emitido' })}
          className={`p-3.5 rounded-2xl border cursor-pointer transition shadow-xs ${
            filtros.status === 'emitido'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-500 ring-2 ring-emerald-400/40'
              : 'bg-white dark:bg-[#0c1322] border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold uppercase block tracking-wider">Emitidas</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">{metrics.emitidas}</span>
            <span className="text-[10px] text-emerald-600">NFs</span>
          </div>
        </div>

        {/* Divergentes */}
        <div
          onClick={() => onFiltrosChange({ ...filtros, status: filtros.status === 'divergente' ? 'todos' : 'divergente' })}
          className={`p-3.5 rounded-2xl border cursor-pointer transition shadow-xs ${
            filtros.status === 'divergente'
              ? 'bg-rose-50 dark:bg-rose-950/70 border-rose-400 dark:border-rose-500 ring-2 ring-rose-400/40'
              : 'bg-white dark:bg-[#0c1322] border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] text-rose-700 dark:text-rose-400 font-bold uppercase block tracking-wider">Divergentes</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-rose-700 dark:text-rose-300 tabular-nums">{metrics.divergentes}</span>
            <span className="text-[10px] text-rose-600">NFs</span>
          </div>
        </div>

        {/* Canceladas */}
        <div
          onClick={() => onFiltrosChange({ ...filtros, status: filtros.status === 'cancelado' ? 'todos' : 'cancelado' })}
          className={`p-3.5 rounded-2xl border cursor-pointer transition shadow-xs ${
            filtros.status === 'cancelado'
              ? 'bg-slate-200 dark:bg-slate-800 border-slate-400 dark:border-slate-600 ring-2 ring-slate-400/40'
              : 'bg-white dark:bg-[#0c1322] border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold uppercase block tracking-wider">Canceladas</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-[#526175] dark:text-slate-400 tabular-nums">{metrics.canceladas}</span>
            <span className="text-[10px] text-[#526175]">NFs</span>
          </div>
        </div>

        {/* % Emitido */}
        <div className="p-3.5 bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl flex flex-col justify-between shadow-xs">
          <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold uppercase block tracking-wider">% Emitido</span>
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-[#FB6F08] tabular-nums">{Math.round(metrics.percentEmitido)}%</span>
              <span className="text-[10px] text-[#526175]">{metrics.emitidas}/{metrics.totalPrevisto}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1.5">
              <div
                className="bg-[#FB6F08] h-full transition-all duration-500 rounded-full"
                style={{ width: `${Math.min(100, metrics.percentEmitido)}%` }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-4 md:p-5 shadow-xs space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#DDE3EA] dark:border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600 dark:text-blue-500" />
            <span className="text-xs font-bold text-[#101828] dark:text-slate-200 tracking-wider">
              Filtros de Pesquisa
            </span>
            <span className="text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50 px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
              {nfsFiltradas.length} de {notasFiscais.length} registros
            </span>
          </div>

          <button
            onClick={handleResetFilters}
            className="text-xs text-[#526175] dark:text-slate-400 hover:text-[#101828] dark:hover:text-slate-100 flex items-center gap-1.5 transition py-1 px-2.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-[#DDE3EA] dark:border-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#FB6F08]" />
            <span>Limpar Filtros</span>
          </button>
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          
          {/* Competência */}
          <div>
            <label className="block text-[#526175] dark:text-slate-400 font-bold mb-1">Competência</label>
            <select
              value={filtros.competencia}
              onChange={(e) => {
                onFiltrosChange({ ...filtros, competencia: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-[#101828] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            >
              <option value="todas">Todas as Competências</option>
              {competencias.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Empresa Emissora */}
          <div>
            <label className="block text-[#526175] dark:text-slate-400 font-bold mb-1">Empresa Emissora</label>
            <select
              value={filtros.empresaId}
              onChange={(e) => {
                onFiltrosChange({ ...filtros, empresaId: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-[#101828] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            >
              <option value="todas">Todas as Emissoras</option>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>{e.sigla} - {e.nome}</option>
              ))}
            </select>
          </div>

          {/* Cliente */}
          <div>
            <label className="block text-[#526175] dark:text-slate-400 font-bold mb-1">Cliente (Tomador)</label>
            <select
              value={filtros.clienteId}
              onChange={(e) => {
                onFiltrosChange({ ...filtros, clienteId: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-[#101828] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            >
              <option value="todas">Todos os Clientes</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>

          {/* Município Emissor */}
          <div>
            <label className="block text-[#526175] dark:text-slate-400 font-bold mb-1">Município Emissor</label>
            <select
              value={filtros.municipio}
              onChange={(e) => {
                onFiltrosChange({ ...filtros, municipio: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-[#101828] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            >
              <option value="todos">Todos os Municípios</option>
              <option value="Vitória">Vitória</option>
              <option value="Vila Velha">Vila Velha</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-[#526175] dark:text-slate-400 font-bold mb-1">Status da NF</label>
            <select
              value={filtros.status}
              onChange={(e) => {
                onFiltrosChange({ ...filtros, status: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-[#101828] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            >
              <option value="todos">Todos os Status</option>
              <option value="previsto">Previsto</option>
              <option value="aguardando medição">Aguardando Medição</option>
              <option value="liberado para emissão">Liberado para Emissão</option>
              <option value="emitido">Emitido</option>
              <option value="divergente">Divergente</option>
              <option value="cancelado">Cancelado</option>
              <option value="tratado">Tratado</option>
            </select>
          </div>

          {/* Número NF Filter */}
          <div>
            <label className="block text-[#526175] dark:text-slate-400 font-bold mb-1">Número da NF</label>
            <input
              type="text"
              placeholder="Ex: 1042"
              value={numeroNFFilter}
              onChange={(e) => {
                setNumeroNFFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-[#101828] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] tabular-nums"
            />
          </div>

        </div>

        {/* Global Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por cliente, empresa emissora, observações ou número..."
            value={filtros.busca}
            onChange={(e) => {
              onFiltrosChange({ ...filtros, busca: e.target.value });
              setCurrentPage(1);
            }}
            className="w-full bg-white dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl pl-10 pr-9 py-2 text-xs text-[#101828] dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
          />
          {filtros.busca && (
            <button
              onClick={() => onFiltrosChange({ ...filtros, busca: '' })}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

      {/* Financial Totals Summary Bar */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium shadow-xs">
        <div className="flex items-center justify-between border-b sm:border-b-0 sm:border-r border-[#DDE3EA] dark:border-slate-800 pb-2 sm:pb-0 sm:pr-4">
          <span className="text-[#526175] dark:text-slate-400 font-bold">Total Valor Bruto Emitido:</span>
          <strong className="text-sm font-bold text-[#101828] dark:text-slate-100 tabular-nums">{formatCurrency(totalBruto)}</strong>
        </div>

        <div className="flex items-center justify-between border-b sm:border-b-0 sm:border-r border-[#DDE3EA] dark:border-slate-800 pb-2 sm:pb-0 sm:pr-4">
          <span className="text-[#526175] dark:text-slate-400 font-bold">Total Retenções Acumuladas:</span>
          <strong className="text-sm font-bold text-[#FB6F08] tabular-nums">{formatCurrency(totalRetencoes)}</strong>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#526175] dark:text-slate-400 font-bold">Total Valor Líquido Emitido:</span>
          <strong className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(totalLiquido)}</strong>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden">
        
        {/* Table Top Toolbar */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between text-xs text-[#526175] dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>Itens por página:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-900 dark:text-slate-200 font-bold focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div>
            Mostrando <strong className="text-slate-800 dark:text-slate-200">{nfsFiltradas.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> - <strong className="text-slate-800 dark:text-slate-200">{Math.min(currentPage * pageSize, nfsFiltradas.length)}</strong> de <strong className="text-slate-800 dark:text-slate-200">{nfsFiltradas.length}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/90 border-b border-[#DDE3EA] dark:border-slate-800 text-[#526175] dark:text-slate-400 font-bold uppercase tracking-wider select-none">
                <th className="p-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={currentNFs.length > 0 && selectedIds.length === currentNFs.length}
                    onChange={toggleSelectAll}
                    className="rounded bg-white dark:bg-slate-800 border-[#DDE3EA] dark:border-slate-700 text-[#FB6F08] focus:ring-[#FB6F08] cursor-pointer"
                  />
                </th>

                <th
                  onClick={() => handleSort('clienteNome')}
                  className="p-3.5 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                >
                  <div className="flex items-center gap-1">
                    <span>Cliente</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th
                  onClick={() => handleSort('empresaEmissoraNome')}
                  className="p-3.5 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                >
                  <div className="flex items-center gap-1">
                    <span>Empresa Emissora</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th className="p-3.5">Serviço</th>

                <th
                  onClick={() => handleSort('valorPrevisto')}
                  className="p-3.5 text-right cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Valor Previsto</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th
                  onClick={() => handleSort('valorBruto')}
                  className="p-3.5 text-right cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Valor Bruto</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th
                  onClick={() => handleSort('valorLiquido')}
                  className="p-3.5 text-right cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Valor Líquido</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th
                  onClick={() => handleSort('status')}
                  className="p-3.5 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                >
                  <div className="flex items-center gap-1">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th className="p-3.5 text-center">Ações</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#DDE3EA] dark:divide-slate-800/60">
              {currentNFs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-[#526175] dark:text-slate-400">
                    Nenhum lançamento fiscal encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                currentNFs.map((nf) => {
                  const statusInfo = STATUS_CONFIG[nf.status];
                  const servicoInfo = SERVICO_BADGE[nf.tipoServico];
                  const isSelected = selectedIds.includes(nf.id);

                  return (
                    <tr
                      key={nf.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/60 transition ${
                        isSelected ? 'bg-blue-50/50 dark:bg-blue-950/40' : ''
                      }`}
                    >
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(nf.id)}
                          className="rounded bg-white dark:bg-slate-800 border-[#DDE3EA] dark:border-slate-700 text-[#FB6F08] focus:ring-[#FB6F08] cursor-pointer"
                        />
                      </td>

                      <td className="p-3.5 max-w-[200px]">
                        <div className="font-bold text-[#101828] dark:text-slate-100 truncate" title={nf.clienteNome}>
                          {nf.clienteNome}
                        </div>
                      </td>

                      <td className="p-3.5 max-w-[180px]">
                        <div className="font-medium text-[#526175] dark:text-slate-300 truncate" title={nf.empresaEmissoraNome}>
                          {nf.empresaEmissoraNome}
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${servicoInfo.bg} ${servicoInfo.text}`}>
                          {servicoInfo.label}
                        </span>
                      </td>

                      <td className="p-3.5 text-right font-semibold text-[#526175] dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {formatCurrency(nf.valorPrevisto || 0)}
                      </td>

                      <td className="p-3.5 text-right font-bold text-[#101828] dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {nf.valorBruto > 0 ? formatCurrency(nf.valorBruto) : '-'}
                      </td>

                      <td className="p-3.5 text-right font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {nf.valorBruto > 0 ? formatCurrency(nf.valorLiquido) : '-'}
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold rounded-full ${statusInfo.badgeBg} ${statusInfo.badgeText}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotBg}`} />
                          {statusInfo.label}
                        </span>
                      </td>

                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          
                          <button
                            onClick={() => onSelectNF(nf)}
                            className="px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 transition flex items-center gap-1 border border-[#DDE3EA] dark:border-slate-700/80"
                            title="Visualizar detalhes da Nota Fiscal"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-bold">Ver</span>
                          </button>

                          {nf.status !== 'emitido' && nf.status !== 'cancelado' && (
                            <button
                              onClick={() => {
                                setQuickEmissionNF(nf);
                                setQuickEmissionNum(nf.numeroNF || '');
                              }}
                              className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-emerald-600 dark:text-emerald-400 transition border border-[#DDE3EA] dark:border-slate-700/80"
                              title="Registrar Emissão"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {nf.status !== 'divergente' && (
                            <button
                              onClick={() => {
                                setQuickDivergenceNF(nf);
                                setQuickDivergenceMotivo(nf.divergenciaMotivo || '');
                              }}
                              className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400 transition border border-[#DDE3EA] dark:border-slate-700/80"
                              title="Sinalizar Divergência"
                            >
                              <AlertCircle className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {nf.status === 'divergente' && (
                            <button
                              onClick={() => {
                                setQuickTratadoNF(nf);
                                setQuickTratadoNota('');
                              }}
                              className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-teal-100 dark:hover:bg-teal-950 text-teal-600 dark:text-teal-400 transition border border-[#DDE3EA] dark:border-slate-700/80"
                              title="Marcar como Tratado"
                            >
                              <CheckCheck className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => setHistoryNF(nf)}
                            className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#526175] dark:text-slate-400 transition border border-[#DDE3EA] dark:border-slate-700/80"
                            title="Histórico"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/80 border-t border-[#DDE3EA] dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#526175] dark:text-slate-400">
          <div>
            Página <strong className="text-[#101828] dark:text-slate-200">{currentPage}</strong> de <strong className="text-[#101828] dark:text-slate-200">{totalPages}</strong>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const pNum = i + 1;
              if (
                pNum === 1 ||
                pNum === totalPages ||
                (pNum >= currentPage - 1 && pNum <= currentPage + 1)
              ) {
                return (
                  <button
                    key={pNum}
                    onClick={() => setCurrentPage(pNum)}
                    className={`w-7 h-7 rounded-xl text-xs font-bold transition ${
                      currentPage === pNum
                        ? 'bg-[#FB6F08] text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              } else if (
                (pNum === 2 && currentPage > 3) ||
                (pNum === totalPages - 1 && currentPage < totalPages - 2)
              ) {
                return <span key={pNum} className="px-1 text-slate-400">...</span>;
              }
              return null;
            })}

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
            >
              <span>Próximo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Quick Emission Modal */}
      {quickEmissionNF && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Registrar Emissão de Nota Fiscal
              </span>
              <button onClick={() => setQuickEmissionNF(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600 dark:text-slate-300">
              Informe o número oficial e a data de emissão para a NF do cliente <strong>{quickEmissionNF.clienteNome}</strong>.
            </p>

            <form onSubmit={handleConfirmQuickEmission} className="space-y-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Número da NF *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 1045"
                  value={quickEmissionNum}
                  onChange={(e) => setQuickEmissionNum(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Data de Emissão *</label>
                <input
                  type="date"
                  required
                  value={quickEmissionDate}
                  onChange={(e) => setQuickEmissionDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setQuickEmissionNF(null)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition"
                >
                  Confirmar Emissão
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Divergence Modal */}
      {quickDivergenceNF && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
                <AlertCircle className="w-5 h-5 text-rose-500" />
                Sinalizar Divergência Fiscal
              </span>
              <button onClick={() => setQuickDivergenceNF(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600 dark:text-slate-300">
              Descreva o motivo da divergência identificada na NF do cliente <strong>{quickDivergenceNF.clienteNome}</strong>.
            </p>

            <form onSubmit={handleConfirmQuickDivergence} className="space-y-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Motivo da Divergência *</label>
                <textarea
                  required
                  rows={3}
                  value={quickDivergenceMotivo}
                  onChange={(e) => setQuickDivergenceMotivo(e.target.value)}
                  placeholder="Ex: Valor de retenção de ISS divergente do contrato. Aguardando medição ajustada."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setQuickDivergenceNF(null)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-sm transition"
                >
                  Confirmar Divergência
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Tratado Modal */}
      {quickTratadoNF && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
                <CheckCheck className="w-5 h-5 text-teal-500" />
                Marcar como Tratado
              </span>
              <button onClick={() => setQuickTratadoNF(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600 dark:text-slate-300">
              A divergência da NF de <strong>{quickTratadoNF.clienteNome}</strong> foi solucionada?
            </p>

            <form onSubmit={handleConfirmQuickTratado} className="space-y-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Notas do Tratamento</label>
                <textarea
                  rows={2}
                  value={quickTratadoNota}
                  onChange={(e) => setQuickTratadoNota(e.target.value)}
                  placeholder="Ajuste autorizado pela gerência comercial."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setQuickTratadoNF(null)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm transition"
                >
                  Marcar como Tratado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit History Modal */}
      {historyNF && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
                <History className="w-5 h-5 text-blue-500" />
                Histórico de Auditoria - NF #{historyNF.numeroNF || 'Sem Número'}
              </span>
              <button onClick={() => setHistoryNF(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {historyNF.historicoStatus && historyNF.historicoStatus.length > 0 ? (
                historyNF.historicoStatus.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                      <span>Status: {item.status.toUpperCase()}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{formatDate(item.dataHora)}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-[11px]">Usuário: {item.usuario}</p>
                    {item.observacao && (
                      <p className="text-slate-700 dark:text-slate-300 italic text-[11px] bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        "{item.observacao}"
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-center py-4">Nenhum registro de auditoria disponível.</p>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setHistoryNF(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Confirmation Modal */}
      {exportModalType && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs text-slate-900 dark:text-slate-100 text-center">
            <Download className="w-10 h-10 text-[#FB6F08] mx-auto" />
            <h3 className="text-sm font-extrabold">Exportar Relatório Fiscal ({exportModalType.toUpperCase()})</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Serão exportados <strong>{nfsFiltradas.length}</strong> registros conforme os filtros vigentes.
            </p>

            <div className="flex justify-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setExportModalType(null)}
                className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDownloadExport(exportModalType)}
                className="px-4 py-2 bg-[#FB6F08] hover:bg-[#e05f00] text-white font-bold rounded-xl shadow-sm transition"
              >
                Baixar Arquivo
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
