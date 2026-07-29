import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  DollarSign, 
  AlertTriangle, 
  Unlink, 
  Info,
  TrendingUp,
  X,
  Building2,
  Calendar,
  FileText,
  Database,
  ShieldAlert,
  Search,
  ExternalLink
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { ItemServicoExtra, FiltrosServicoExtra } from '../types';
import { mockServicosExtrasList, calculateServicosExtrasKPIs } from './servicos-extras/mockServicosExtras';
import { ServicosExtrasFiltros } from './servicos-extras/ServicosExtrasFiltros';
import { ServicosExtrasTabela } from './servicos-extras/ServicosExtrasTabela';

export const ServicosExtrasView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('visao-geral');
  const [items] = useState<ItemServicoExtra[]>(mockServicosExtrasList);
  
  const [filtros, setFiltros] = useState<FiltrosServicoExtra>({
    competencia: 'todos',
    empresaEmissora: 'todos',
    cliente: 'todos',
    tipoServicoExtra: 'todos',
    origem: 'todos',
    situacao: 'todos',
    confianca: 'todos',
    somenteDivergente: false,
    busca: '',
  });

  const [selectedItemForDetails, setSelectedItemForDetails] = useState<ItemServicoExtra | null>(null);
  const [actionFeedbackModal, setActionFeedbackModal] = useState<{ action: string; item: ItemServicoExtra } | null>(null);

  // Cálculo dinâmico de todos os indicadores a partir da lista local (Requisito 1)
  const indicadores = useMemo(() => {
    return calculateServicosExtrasKPIs(items);
  }, [items]);

  // Opções únicas para os filtros de dropdown (Requisito 2)
  const todasCompetencias = useMemo(() => {
    return Array.from(new Set(items.map((i) => i.competencia))).sort();
  }, [items]);

  const todasEmpresas = useMemo(() => {
    return Array.from(new Set(items.map((i) => i.empresaEmissoraNome))).sort();
  }, [items]);

  const todosClientes = useMemo(() => {
    return Array.from(new Set(items.map((i) => i.clienteNome))).sort();
  }, [items]);

  const handleLimparFiltros = () => {
    setFiltros({
      competencia: 'todos',
      empresaEmissora: 'todos',
      cliente: 'todos',
      tipoServicoExtra: 'todos',
      origem: 'todos',
      situacao: 'todos',
      confianca: 'todos',
      somenteDivergente: false,
      busca: '',
    });
  };

  // Filtragem combinada por Aba e por Filtros da Toolbar
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Filtro de aba
      if (activeTab === 'aguardando-validacao' && item.situacao !== 'Aguardando validação') return false;
      if (activeTab === 'aguardando-emissao' && item.situacao !== 'Aguardando emissão') return false;
      if (activeTab === 'emitidos' && (!item.nfseNumero || item.statusNfse === 'Cancelada')) return false;
      if (activeTab === 'divergencias' && !(item.situacao === 'Divergente' || (item.nfseNumero && item.statusNfse !== 'Cancelada' && item.diferenca !== 0))) return false;
      if (activeTab === 'sem-vinculo' && !item.semVinculo) return false;

      // Filtros do painel
      if (filtros.competencia !== 'todos' && item.competencia !== filtros.competencia) return false;
      if (filtros.empresaEmissora !== 'todos' && item.empresaEmissoraNome !== filtros.empresaEmissora) return false;
      if (filtros.cliente !== 'todos' && item.clienteNome !== filtros.cliente) return false;
      if (filtros.tipoServicoExtra !== 'todos' && item.tipoServicoExtra !== filtros.tipoServicoExtra) return false;
      if (filtros.origem !== 'todos' && item.origem !== filtros.origem) return false;
      if (filtros.situacao !== 'todos' && item.situacao !== filtros.situacao) return false;
      if (filtros.confianca !== 'todos' && item.confianca !== filtros.confianca) return false;
      if (filtros.somenteDivergente && !(item.situacao === 'Divergente' || (item.nfseNumero && item.statusNfse !== 'Cancelada' && item.diferenca !== 0))) return false;

      // Busca textual (Requisito 2)
      if (filtros.busca.trim() !== '') {
        const query = filtros.busca.toLowerCase();
        const matchCliente = item.clienteNome.toLowerCase().includes(query);
        const matchCnpj = item.cnpjTomador.toLowerCase().includes(query);
        const matchNfse = item.nfseNumero ? item.nfseNumero.toLowerCase().includes(query) : false;
        const matchDesc = item.descricao.toLowerCase().includes(query);
        const matchOrigem = item.origem.toLowerCase().includes(query);
        const matchTipo = item.tipoServicoExtra.toLowerCase().includes(query);
        if (!matchCliente && !matchCnpj && !matchNfse && !matchDesc && !matchOrigem && !matchTipo) {
          return false;
        }
      }

      return true;
    });
  }, [items, activeTab, filtros]);

  const tabs = [
    { id: 'visao-geral', label: 'Visão geral', count: indicadores.servicosIdentificados },
    { id: 'aguardando-validacao', label: 'Aguardando validação', count: indicadores.aguardandoValidacao },
    { id: 'aguardando-emissao', label: 'Aguardando emissão', count: indicadores.aguardandoEmissao },
    { id: 'emitidos', label: 'Emitidos', count: indicadores.nfseEmitidas },
    { id: 'divergencias', label: 'Divergências', count: indicadores.divergencias },
    { id: 'sem-vinculo', label: 'Sem vínculo', count: indicadores.semVinculo },
  ];

  return (
    <div className="space-y-6 pb-12 transition-colors animate-fade-in">
      
      {/* Header da Página */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <h1 className="text-xl font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2.5">
              <div className="p-2 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl">
                <Briefcase className="w-5 h-5" />
              </div>
              Serviços Extras
            </h1>
            <span className="px-3 py-1 text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 rounded-full flex items-center gap-1.5 shadow-2xs">
              <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              Dados simulados e calculados dinamicamente
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#526175] dark:text-slate-400">
            Controle de serviços eventuais e adicionais fora do faturamento recorrente.
          </p>
        </div>
      </div>

      {/* Indicadores / KPI Cards (Requisitos 1 e 7 - calculados dinamicamente) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xs font-bold text-[#101828] dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#FB6F08]" />
              Indicadores de Serviços Eventuais
            </h2>
            <div 
              title="Os indicadores representam condições operacionais e podem se sobrepor." 
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/40 text-[#FB6F08] dark:text-orange-300 text-[11px] font-bold cursor-help border border-orange-200 dark:border-orange-900/60 transition"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Sobreposição operacional</span>
            </div>
          </div>
          <span className="text-[11px] font-medium text-[#526175] dark:text-slate-400 italic">
            * Os indicadores representam condições operacionais e podem se sobrepor.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          
          {/* 1. Serviços identificados */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Serviços identificados</span>
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-600 dark:text-slate-300">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-2xl font-extrabold text-[#101828] dark:text-slate-100 tabular-nums">
                {indicadores.servicosIdentificados}
              </strong>
              <span className="text-[11px] font-medium text-[#526175] dark:text-slate-400">
                Total registrado
              </span>
            </div>
          </div>

          {/* 2. Aguardando validação */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Aguardando validação</span>
              <div className="p-1.5 bg-amber-100 dark:bg-amber-950/80 rounded-lg text-amber-700 dark:text-amber-300">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                {indicadores.aguardandoValidacao}
              </strong>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 rounded-md">
                Pendente
              </span>
            </div>
          </div>

          {/* 3. Aguardando emissão */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Aguardando emissão</span>
              <div className="p-1.5 bg-blue-100 dark:bg-blue-950/80 rounded-lg text-blue-700 dark:text-blue-300">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
                {indicadores.aguardandoEmissao}
              </strong>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 rounded-md">
                Aprovado
              </span>
            </div>
          </div>

          {/* 4. NFS-e emitidas */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">NFS-e emitidas</span>
              <div className="p-1.5 bg-emerald-100 dark:bg-emerald-950/80 rounded-lg text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {indicadores.nfseEmitidas}
              </strong>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 rounded-md">
                Concluído
              </span>
            </div>
          </div>

          {/* 5. Valor extra previsto */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Valor extra previsto</span>
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-600 dark:text-slate-300">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-lg sm:text-xl font-extrabold text-[#101828] dark:text-slate-100 tabular-nums">
                {formatCurrency(indicadores.valorExtraPrevisto)}
              </strong>
              <span className="text-[10px] text-[#526175] dark:text-slate-400">
                Estimado
              </span>
            </div>
          </div>

          {/* 6. Valor extra emitido */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Valor extra emitido</span>
              <div className="p-1.5 bg-emerald-100 dark:bg-emerald-950/80 rounded-lg text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatCurrency(indicadores.valorExtraEmitido)}
              </strong>
              <span className="text-[10px] text-[#526175] dark:text-slate-400">
                Faturado
              </span>
            </div>
          </div>

          {/* 7. Divergências */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Divergências</span>
              <div className="p-1.5 bg-rose-100 dark:bg-rose-950/80 rounded-lg text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">
                {indicadores.divergencias}
              </strong>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 rounded-md">
                Atenção
              </span>
            </div>
          </div>

          {/* 8. Sem vínculo */}
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200">Sem vínculo</span>
              <div className="p-1.5 bg-purple-100 dark:bg-purple-950/80 rounded-lg text-purple-700 dark:text-purple-300">
                <Unlink className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <strong className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 tabular-nums">
                {indicadores.semVinculo}
              </strong>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 rounded-md">
                Desvinculado
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Filtros Toolbar (Requisito 2) */}
      <ServicosExtrasFiltros
        filtros={filtros}
        competencias={todasCompetencias}
        empresas={todasEmpresas}
        clientes={todosClientes}
        onFiltrosChange={setFiltros}
        onLimparFiltros={handleLimparFiltros}
      />

      {/* Abas de navegação (Visões) */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto shadow-2xs">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#FB6F08] text-white shadow-xs'
                    : 'text-[#526175] dark:text-slate-400 hover:text-[#101828] dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] rounded-md ${
                    isActive
                      ? 'bg-white/20 text-white font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tabela de Serviços Extras (Requisitos 3, 7 e 8) */}
        <ServicosExtrasTabela
          items={filteredItems}
          onViewDetails={(item) => setSelectedItemForDetails(item)}
          onActionClick={(action, item) => setActionFeedbackModal({ action, item })}
        />
      </div>

      {/* Modal / Painel Visualizar Detalhes e CNPJ (Requisito 3 e 8) */}
      {selectedItemForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
            
            <div className="p-6 bg-slate-50 dark:bg-slate-900/80 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#101828] dark:text-slate-100">
                    Detalhes do Serviço Eventual
                  </h3>
                  <span className="text-xs text-[#526175] dark:text-slate-400">
                    Competência: <strong className="text-[#101828] dark:text-slate-200">{selectedItemForDetails.competencia}</strong> • ID: {selectedItemForDetails.id}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedItemForDetails(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              
              {/* Secão Cliente e CNPJ (CNPJ exibido aqui conforme Requisito 3) */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-[#DDE3EA] dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#FB6F08]" />
                    Tomador (Cliente)
                  </span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[#101828] dark:text-slate-200">
                    CNPJ: {selectedItemForDetails.cnpjTomador}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#101828] dark:text-slate-100">
                  {selectedItemForDetails.clienteNome}
                </h4>
                <div className="text-xs text-[#526175] dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                  <span>Empresa Emissora: <strong className="text-[#101828] dark:text-slate-200">{selectedItemForDetails.empresaEmissoraNome}</strong></span>
                  <span>Origem do registro: <strong className="text-[#101828] dark:text-slate-200">{selectedItemForDetails.origem}</strong></span>
                </div>
              </div>

              {/* Seção Serviço e Período */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-[#DDE3EA] dark:border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-[#FB6F08]" />
                    Tipo de Serviço Extra
                  </span>
                  <p className="text-sm font-bold text-[#101828] dark:text-slate-100">
                    {selectedItemForDetails.tipoServicoExtra}
                  </p>
                  <p className="text-xs text-[#526175] dark:text-slate-400 pt-1">
                    {selectedItemForDetails.descricao}
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-[#DDE3EA] dark:border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#FB6F08]" />
                    Período de Execução
                  </span>
                  <p className="text-sm font-bold text-[#101828] dark:text-slate-100">
                    {selectedItemForDetails.periodoExecucao}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-medium text-[#526175] dark:text-slate-400">Confiança:</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#101828] dark:text-slate-200">
                      {selectedItemForDetails.confianca}
                    </span>
                  </div>
                </div>
              </div>

              {/* Seção Financeira e NFS-e */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-[#DDE3EA] dark:border-slate-800 space-y-3">
                <h5 className="text-xs font-bold uppercase text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  Comparativo Financeiro e Documento Fiscal
                </h5>
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div>
                    <span className="text-[10px] text-[#526175] dark:text-slate-400 block">Valor Esperado</span>
                    <strong className="text-sm font-bold text-[#101828] dark:text-slate-100 tabular-nums">
                      {formatCurrency(selectedItemForDetails.valorEsperado)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526175] dark:text-slate-400 block">Valor Emitido</span>
                    <strong className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {(!selectedItemForDetails.nfseNumero || selectedItemForDetails.statusNfse === 'Cancelada') 
                        ? 'Aguardando emissão' 
                        : formatCurrency(selectedItemForDetails.valorBrutoEmitido)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526175] dark:text-slate-400 block">Diferença</span>
                    <strong className={`text-sm font-bold tabular-nums ${
                      selectedItemForDetails.diferenca < 0 
                        ? 'text-rose-600 dark:text-rose-400' 
                        : selectedItemForDetails.diferenca > 0 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}>
                      {(!selectedItemForDetails.nfseNumero || selectedItemForDetails.statusNfse === 'Cancelada')
                        ? '-'
                        : selectedItemForDetails.diferenca > 0 
                        ? `+${formatCurrency(selectedItemForDetails.diferenca)}`
                        : formatCurrency(selectedItemForDetails.diferenca)}
                    </strong>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[#526175] dark:text-slate-400">Documento: </span>
                    <strong className="text-[#101828] dark:text-slate-100">
                      {selectedItemForDetails.nfseNumero || 'Pendente de emissão fiscal'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#526175] dark:text-slate-400">Situação Principal: </span>
                    <strong className="px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950/80 text-[#FB6F08] font-bold">
                      {selectedItemForDetails.situacao}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Observação / Identificação Sugerida */}
              {selectedItemForDetails.identificacaoSugerida && (
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-300 block mb-0.5">
                      Identificação sugerida pelo sistema:
                    </span>
                    <p className="text-xs text-amber-900 dark:text-amber-200/90 leading-relaxed">
                      {selectedItemForDetails.identificacaoSugerida}
                    </p>
                  </div>
                </div>
              )}

            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-[#DDE3EA] dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedItemForDetails(null)}
                className="px-5 py-2 text-xs font-bold text-white bg-[#101828] dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 rounded-xl transition cursor-pointer"
              >
                Fechar Detalhes
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Modal Feedback Ação Visual (Requisito 8) */}
      {actionFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-5 bg-slate-50 dark:bg-slate-900/80 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl">
                  {actionFeedbackModal.action === 'Analisar' && <Search className="w-5 h-5" />}
                  {actionFeedbackModal.action === 'Ver NFS-e' && <FileText className="w-5 h-5" />}
                  {actionFeedbackModal.action === 'Ver origem' && <ExternalLink className="w-5 h-5" />}
                </div>
                <h3 className="text-sm font-bold text-[#101828] dark:text-slate-100">
                  Ação visual: {actionFeedbackModal.action}
                </h3>
              </div>
              <button
                onClick={() => setActionFeedbackModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-center">
              <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-left">
                <span className="text-[11px] font-bold text-[#526175] dark:text-slate-400 block">Cliente & Serviço:</span>
                <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 block truncate">
                  {actionFeedbackModal.item.clienteNome}
                </strong>
                <span className="text-[11px] text-[#526175] dark:text-slate-400 block truncate">
                  {actionFeedbackModal.item.tipoServicoExtra} • Origem: {actionFeedbackModal.item.origem}
                </span>
              </div>

              <p className="text-xs text-[#526175] dark:text-slate-400 leading-relaxed">
                Esta é uma ação de visualização do protótipo. Nas próximas etapas, clicar em <strong>"{actionFeedbackModal.action}"</strong> abrirá as ferramentas interativas completas sem necessidade de conexões externas.
              </p>

              <button
                onClick={() => setActionFeedbackModal(null)}
                className="w-full py-2.5 text-xs font-bold text-white bg-[#FB6F08] hover:bg-[#e05f00] rounded-xl transition cursor-pointer shadow-xs"
              >
                Compreendido
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
