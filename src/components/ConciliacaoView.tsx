import React, { useState, useMemo } from 'react';
import { 
  ItemConciliacao, 
  FiltrosConciliacao, 
  EmpresaEmissora, 
  ClienteTomador, 
  Contrato, 
  LinhaServicoContrato, 
  NotaFiscal, 
  PerfilUsuario, 
  TipoTratamento,
  SituacaoConciliacao 
} from '../types';
import { formatCurrency, formatCNPJ, formatDate } from '../utils/formatters';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  UserX, 
  FileX, 
  Copy, 
  Eye, 
  Link2, 
  ShieldCheck, 
  History, 
  HelpCircle,
  Unlink,
  Layers
} from 'lucide-react';

import { ConciliacaoHeader } from './conciliacao/ConciliacaoHeader';
import { ConciliacaoIndicadores } from './conciliacao/ConciliacaoIndicadores';
import { ConciliacaoPrioridades } from './conciliacao/ConciliacaoPrioridades';
import { ConciliacaoFiltros } from './conciliacao/ConciliacaoFiltros';
import { ConciliacaoDetalhesModal } from './conciliacao/ConciliacaoDetalhesModal';
import { ConciliacaoTratarModal } from './conciliacao/ConciliacaoTratarModal';
import { ConciliacaoVincularModal } from './conciliacao/ConciliacaoVincularModal';
import { ConciliacaoHistoricoModal } from './conciliacao/ConciliacaoHistoricoModal';

interface ConciliacaoViewProps {
  items: ItemConciliacao[];
  empresas: EmpresaEmissora[];
  clientes: ClienteTomador[];
  contratos: Contrato[];
  linhasServico: LinhaServicoContrato[];
  notasFiscais: NotaFiscal[];
  competenciaAtual: string;
  todasCompetencias: string[];
  currentProfile: PerfilUsuario;
  metaOperacional: number;
  onProfileChange: (p: PerfilUsuario) => void;
  onUpdateItem: (updated: ItemConciliacao) => void;
  onTreatDivergence: (
    itemId: string,
    treatmentData: {
      tipoTratamento: TipoTratamento;
      justificativa: string;
      responsavel: string;
      documentoReferencia: string;
      resultado: string;
    }
  ) => void;
  onLinkNFSE: (itemId: string, nfIdsToLink: string[], justificativa?: string) => void;
  onReopenItem: (itemId: string) => void;
  onMarkForAnalysis: (itemId: string, justificativa: string) => void;
}

export const ConciliacaoView: React.FC<ConciliacaoViewProps> = ({
  items,
  empresas,
  clientes,
  contratos,
  linhasServico,
  notasFiscais,
  competenciaAtual,
  todasCompetencias,
  currentProfile,
  metaOperacional = 85,
  onProfileChange,
  onUpdateItem,
  onTreatDivergence,
  onLinkNFSE,
  onReopenItem,
  onMarkForAnalysis,
}) => {
  // Visões (Tabs)
  const [activeTab, setActiveTab] = useState<string>('Visão geral');

  // Filters State
  const [filtros, setFiltros] = useState<FiltrosConciliacao>({
    competencia: competenciaAtual === 'todas' ? '07/2026' : competenciaAtual,
    empresaId: 'todas',
    clienteId: 'todos',
    cnpj: '',
    contratoId: 'todos',
    linhaServicoId: 'todas',
    municipio: 'todos',
    situacao: 'todas',
    responsavel: '',
    somenteDivergentes: false,
    busca: '',
  });

  // Modal States
  const [selectedItemForDetails, setSelectedItemForDetails] = useState<ItemConciliacao | null>(null);
  const [selectedItemForTratar, setSelectedItemForTratar] = useState<ItemConciliacao | null>(null);
  const [selectedItemForVincular, setSelectedItemForVincular] = useState<ItemConciliacao | null>(null);
  const [selectedItemForHistorico, setSelectedItemForHistorico] = useState<ItemConciliacao | null>(null);

  // Profile permissions
  const isLideranca = currentProfile === 'lideranca';
  const canEdit = !isLideranca;

  // Items per competence
  const baseItemsForKpis = useMemo(() => {
    if (filtros.competencia === 'todas') return items;
    return items.filter((i) => i.competencia === filtros.competencia);
  }, [items, filtros.competencia]);

  // Tab Filtering strictly based on single main situation
  const filteredItems = useMemo(() => {
    return baseItemsForKpis.filter((item) => {
      // Tab filter
      if (activeTab === 'Pendentes de emissão' && item.situacao !== 'Pendente de emissão') {
        return false;
      }
      if (activeTab === 'Divergências' && item.situacao !== 'Divergente') {
        return false;
      }
      if (activeTab === 'Conciliados' && item.situacao !== 'Conciliado') {
        return false;
      }
      if (activeTab === 'Tratados' && item.situacao !== 'Tratado') {
        return false;
      }
      if (activeTab === 'Não vinculados' && item.situacao !== 'Não vinculado') {
        return false;
      }

      // Dropdown filters
      if (filtros.empresaId !== 'todas' && item.empresaEmissoraId !== filtros.empresaId) {
        return false;
      }
      if (filtros.clienteId !== 'todos' && item.clienteId !== filtros.clienteId) {
        return false;
      }
      if (filtros.cnpj.trim() && !item.cnpjTomador.replace(/\D/g, '').includes(filtros.cnpj.replace(/\D/g, ''))) {
        return false;
      }
      if (filtros.contratoId !== 'todos' && item.contratoId !== filtros.contratoId) {
        return false;
      }
      if (filtros.linhaServicoId !== 'todas' && item.linhaServicoId !== filtros.linhaServicoId) {
        return false;
      }
      if (filtros.municipio !== 'todos' && item.municipioEmissor !== filtros.municipio) {
        return false;
      }
      if (filtros.situacao !== 'todas' && item.situacao !== filtros.situacao) {
        return false;
      }
      if (filtros.responsavel.trim() && !item.responsavel.toLowerCase().includes(filtros.responsavel.toLowerCase())) {
        return false;
      }

      // Checkbox somente divergentes
      if (filtros.somenteDivergentes && item.situacao !== 'Divergente' && item.situacao !== 'Não vinculado') {
        return false;
      }

      // Free Text Search
      if (filtros.busca.trim()) {
        const term = filtros.busca.toLowerCase();
        const matchName = item.clienteNome.toLowerCase().includes(term);
        const matchCnpj = item.cnpjTomador.includes(term);
        const matchNf = item.numerosNFSE.some((n) => n.toLowerCase().includes(term));
        const matchContract = item.codigoContrato.toLowerCase().includes(term);
        const matchService = item.tipoServico.toLowerCase().includes(term) || item.linhaServicoDescricao.toLowerCase().includes(term);
        const matchMotivo = item.motivoDivergencia.toLowerCase().includes(term);
        if (!matchName && !matchCnpj && !matchNf && !matchContract && !matchService && !matchMotivo) {
          return false;
        }
      }

      return true;
    });
  }, [baseItemsForKpis, filtros, activeTab]);

  // Indicator Calculations for ConciliacaoIndicadores (Requirements 1, 2, 3)
  const valorPrevistoOriginal = baseItemsForKpis.reduce((acc, curr) => acc + curr.valorContratualBase, 0); // 685.000
  const movimentacoesCompetencia = baseItemsForKpis.reduce((acc, curr) => acc + curr.movimentacoesAjustes, 0); // +32.000
  const valorPrevistoAjustado = baseItemsForKpis.reduce((acc, curr) => acc + curr.valorPrevistoAjustado, 0); // 717.000
  const valorBrutoEmitido = baseItemsForKpis.reduce((acc, curr) => acc + curr.valorBrutoEmitidoTotal, 0); // 668.500
  const valorLiquidoEmitido = baseItemsForKpis.reduce((acc, curr) => acc + curr.valorLiquidoEmitidoTotal, 0); // 570.670
  
  const valorPendenteSemEmissao = baseItemsForKpis
    .filter((i) => i.situacao === 'Pendente de emissão')
    .reduce((acc, curr) => acc + curr.valorPrevistoAjustado, 0); // 100.000

  const diferencaFinanceira = valorBrutoEmitido - valorPrevistoAjustado; // -48.500

  // Valor em divergência: montante financeiro total associado a divergências ativas
  const valorEmDivergencia = baseItemsForKpis
    .filter((i) => i.situacao === 'Divergente' || i.situacao === 'Não vinculado')
    .reduce((acc, curr) => acc + (curr.valorBrutoEmitidoTotal || curr.valorPrevistoAjustado), 0); // 180.500

  const qtdNfPrevistas = baseItemsForKpis.length; // 13
  const qtdNfEmitidas = baseItemsForKpis.filter((i) => i.nfsEIds.length > 0 && i.valorBrutoEmitidoTotal > 0).length; // 10

  const progressoOperacional = qtdNfPrevistas > 0 ? (qtdNfEmitidas / qtdNfPrevistas) * 100 : 0; // 76.9%
  const coberturaFinanceira = valorPrevistoAjustado > 0 ? (valorBrutoEmitido / valorPrevistoAjustado) * 100 : 0; // 93.2%

  // Tab counts (Sum = 13)
  const countVisaoGeral = baseItemsForKpis.length;
  const countPendentes = baseItemsForKpis.filter((i) => i.situacao === 'Pendente de emissão').length;
  const countDivergencias = baseItemsForKpis.filter((i) => i.situacao === 'Divergente').length;
  const countConciliados = baseItemsForKpis.filter((i) => i.situacao === 'Conciliado').length;
  const countTratados = baseItemsForKpis.filter((i) => i.situacao === 'Tratado').length;
  const countNaoVinculados = baseItemsForKpis.filter((i) => i.situacao === 'Não vinculado').length;

  const handleLimparFiltros = () => {
    setFiltros({
      competencia: '07/2026',
      empresaId: 'todas',
      clienteId: 'todos',
      cnpj: '',
      contratoId: 'todos',
      linhaServicoId: 'todas',
      municipio: 'todos',
      situacao: 'todas',
      responsavel: '',
      somenteDivergentes: false,
      busca: '',
    });
  };

  // Helper for status badge formatting
  const getStatusBadge = (item: ItemConciliacao) => {
    switch (item.situacao) {
      case 'Conciliado':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 rounded-full border border-emerald-300 dark:border-emerald-800 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3 h-3" /> Conciliado
          </span>
        );
      case 'Pendente de emissão':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 rounded-full border border-amber-300 dark:border-amber-800 flex items-center gap-1 w-fit">
            <Clock className="w-3 h-3" /> Aguardando captura da NF
          </span>
        );
      case 'Divergente':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 rounded-full border border-rose-300 dark:border-rose-800 flex items-center gap-1 w-fit">
            <AlertTriangle className="w-3 h-3" /> Divergente
          </span>
        );
      case 'Não vinculado':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 rounded-full border border-purple-300 dark:border-purple-800 flex items-center gap-1 w-fit">
            <Unlink className="w-3 h-3" /> Não Vinculado
          </span>
        );
      case 'Tratado':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300 rounded-full border border-teal-300 dark:border-teal-800 flex items-center gap-1 w-fit">
            <ShieldCheck className="w-3 h-3" /> Tratado
          </span>
        );
      default:
        return null;
    }
  };

  const tabsData = [
    { 
      id: 'Visão geral', 
      label: 'Visão Geral', 
      count: countVisaoGeral,
      tooltip: 'Todos os 13 registros auditados na competência selecionada.'
    },
    { 
      id: 'Pendentes de emissão', 
      label: 'Aguardando captura',
      count: countPendentes,
      tooltip: 'Linhas previstas que ainda não possuem NFS-e ativa vinculada.'
    },
    { 
      id: 'Divergências', 
      label: 'Divergências', 
      count: countDivergencias,
      tooltip: 'Registros com divergências ativas de valor, serviço, duplicidade ou cadastro.'
    },
    { 
      id: 'Conciliados', 
      label: 'Conciliados 100%', 
      count: countConciliados,
      tooltip: 'Registros auditados onde o valor emitido coincide exatamente com o previsto ajustado.'
    },
    { 
      id: 'Tratados', 
      label: 'Tratados', 
      count: countTratados,
      tooltip: 'Divergências que já receberam tratamento e justificativa aprovada.'
    },
    { 
      id: 'Não vinculados', 
      label: 'Não Vinculados', 
      count: countNaoVinculados,
      tooltip: 'Registros sem vínculo direto entre o portal municipal e a base contratual.'
    },
  ];

  return (
    <div className="space-y-6 pb-12 transition-colors">
      
      {/* Module Header */}
      <ConciliacaoHeader
        competencia={filtros.competencia}
        currentProfile={currentProfile}
        onProfileChange={onProfileChange}
        totalRegistros={items.length}
        totalDivergencias={countDivergencias}
      />

      {/* Indicadores Bar */}
      <ConciliacaoIndicadores
        valorPrevistoOriginal={valorPrevistoOriginal}
        movimentacoesCompetencia={movimentacoesCompetencia}
        valorPrevistoAjustado={valorPrevistoAjustado}
        valorBrutoEmitido={valorBrutoEmitido}
        valorLiquidoEmitido={valorLiquidoEmitido}
        valorPendenteSemEmissao={valorPendenteSemEmissao}
        diferencaFinanceira={diferencaFinanceira}
        valorEmDivergencia={valorEmDivergencia}
        qtdNfPrevistas={qtdNfPrevistas}
        qtdNfEmitidas={qtdNfEmitidas}
        progressoOperacional={progressoOperacional}
        coberturaFinanceira={coberturaFinanceira}
        metaOperacional={metaOperacional}
      />

      {/* Prioridades da Competência Card */}
      <ConciliacaoPrioridades
        items={baseItemsForKpis}
        metaOperacional={metaOperacional}
        onSelectItem={(item) => setSelectedItemForDetails(item)}
        onSelectTab={(tabName) => setActiveTab(tabName)}
      />

      {/* Filtros Toolbar */}
      <ConciliacaoFiltros
        filtros={filtros}
        competencias={todasCompetencias}
        empresas={empresas}
        clientes={clientes}
        contratos={contratos}
        linhasServico={linhasServico}
        onFiltrosChange={setFiltros}
        onLimparFiltros={handleLimparFiltros}
      />

      {/* Visões (Tabs) Bar with Criteria Tooltips */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
        {tabsData.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <div key={tab.id} className="relative group shrink-0">
              <button
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#FB6F08] text-white shadow-xs'
                    : 'text-[#526175] dark:text-slate-400 hover:text-[#101828] dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 text-[10px] rounded-md ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  {tab.count}
                </span>
              </button>

              {/* Tooltip on tab hover */}
              <div className="absolute left-0 top-full mt-1 hidden group-hover:block w-56 p-2 bg-slate-900 text-slate-100 text-[10px] rounded-xl shadow-xl z-30 border border-slate-700 leading-tight pointer-events-none">
                {tab.tooltip}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabela Principal de Conciliação */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden">
        
        <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-[#DDE3EA] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase text-[#101828] dark:text-slate-300 tracking-wider">
            {activeTab === 'Divergências' ? 'Divergências Abertas na Competência' : 'Tabela de Conciliação Fiscal'} ({filteredItems.length} registros)
          </span>
          <span className="text-[11px] text-[#526175] dark:text-slate-400">
            * Clique em "Visualizar" para acessar o Painel Comparativo completo (Previsto × Emitido)
          </span>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'Divergências' ? (
            /* Requirement 7: Prioritized Column Order for Divergências */
            <table className="w-full text-left text-xs border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/80 border-b border-[#DDE3EA] dark:border-slate-800 text-[#526175] dark:text-slate-400 font-bold uppercase tracking-wider select-none">
                  <th className="p-3 w-1/5 min-w-[180px]">Cliente</th>
                  <th className="p-3">Empresa Emissora</th>
                  <th className="p-3">Serviço</th>
                  <th className="p-3 text-right whitespace-nowrap">Previsto Ajustado</th>
                  <th className="p-3 text-right whitespace-nowrap">Bruto Emitido</th>
                  <th className="p-3 text-right whitespace-nowrap">Diferença</th>
                  <th className="p-3 min-w-[150px]">Motivo da Divergência</th>
                  <th className="p-3 whitespace-nowrap">Situação</th>
                  <th className="p-3 text-center whitespace-nowrap min-w-[120px]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3EA] dark:divide-slate-800/60">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-500">
                      Nenhuma divergência aberta para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group">
                      <td className="p-3">
                        <div className="font-bold text-[#101828] dark:text-slate-100">
                          {item.clienteNome}
                        </div>
                      </td>
                      <td className="p-3 font-semibold text-[#526175] dark:text-slate-300 whitespace-nowrap">
                        {item.empresaEmissoraNome}
                      </td>
                      <td className="p-3">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {item.linhaServicoDescricao}
                        </span>
                      </td>
                      <td className="p-3 text-right font-bold text-[#101828] dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.valorPrevistoAjustado)}
                      </td>
                      <td className="p-3 text-right font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.valorBrutoEmitidoTotal)}
                      </td>
                      <td className="p-3 text-right font-bold tabular-nums whitespace-nowrap text-rose-600 dark:text-rose-400">
                        {item.diferenca > 0 ? `+${formatCurrency(item.diferenca)}` : formatCurrency(item.diferenca)}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 text-[11px] font-bold bg-rose-50 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 rounded-md border border-rose-200 dark:border-rose-900">
                          {item.motivoDivergencia}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {getStatusBadge(item)}
                      </td>
                      <td className="p-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setSelectedItemForDetails(item)}
                            title="Visualizar Painel Comparativo"
                            className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/80 rounded-lg transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {canEdit && (
                            <button
                              onClick={() => setSelectedItemForTratar(item)}
                              title="Tratar Divergência"
                              className="px-2.5 py-1 text-[11px] font-bold text-white bg-[#FB6F08] hover:bg-[#e05f00] rounded-lg transition cursor-pointer"
                            >
                              Tratar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            /* Standard Table for Other Tabs */
            <table className="w-full text-left text-xs border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/80 border-b border-[#DDE3EA] dark:border-slate-800 text-[#526175] dark:text-slate-400 font-bold uppercase tracking-wider select-none">
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Empresa</th>
                  <th className="p-3">Serviço</th>
                  <th className="p-3 text-center">Comp.</th>
                  <th className="p-3 text-right">Previsto Original</th>
                  <th className="p-3 text-right">Movimentações</th>
                  <th className="p-3 text-right">Previsto Ajustado</th>
                  <th className="p-3 text-center">NFS-e</th>
                  <th className="p-3 text-right">Bruto Emitido</th>
                  <th className="p-3 text-right">Diferença</th>
                  <th className="p-3">Situação</th>
                  <th className="p-3">Responsável</th>
                  <th className="p-3 text-center">Ações</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#DDE3EA] dark:divide-slate-800/60">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="p-8 text-center text-slate-500">
                      Nenhum registro encontrado para a aba e filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const isPendenteSemNF = item.situacao === 'Pendente de emissão';

                    let diffColorClass = 'text-emerald-600 dark:text-emerald-400 font-bold';
                    if (isPendenteSemNF) {
                      diffColorClass = 'text-amber-600 dark:text-amber-400 font-bold';
                    } else if (item.diferenca < 0) {
                      diffColorClass = 'text-amber-600 dark:text-amber-400 font-bold';
                    } else if (item.diferenca > 0) {
                      diffColorClass = 'text-rose-600 dark:text-rose-400 font-bold';
                    }

                    return (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group">
                        <td className="p-3">
                          <div className="font-bold text-[#101828] dark:text-slate-100 max-w-[200px] truncate" title={item.clienteNome}>
                            {item.clienteNome}
                          </div>
                        </td>

                        <td className="p-3 font-semibold text-[#526175] dark:text-slate-300 whitespace-nowrap">
                          {item.empresaEmissoraNome}
                        </td>

                        <td className="p-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md">
                            {item.linhaServicoDescricao}
                          </span>
                        </td>

                        <td className="p-3 text-center font-mono font-medium text-[#526175] dark:text-slate-300 whitespace-nowrap">
                          {item.competencia}
                        </td>

                        <td className="p-3 text-right font-medium text-[#526175] dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {formatCurrency(item.valorContratualBase)}
                        </td>

                        <td className="p-3 text-right tabular-nums whitespace-nowrap">
                          <span className={`text-[11px] font-semibold ${
                            item.movimentacoesAjustes < 0 
                              ? 'text-rose-600 dark:text-rose-400' 
                              : item.movimentacoesAjustes > 0 
                              ? 'text-emerald-600 dark:text-emerald-400' 
                              : 'text-slate-400'
                          }`}>
                            {item.movimentacoesAjustes > 0 
                              ? `+${formatCurrency(item.movimentacoesAjustes)}` 
                              : formatCurrency(item.movimentacoesAjustes)}
                          </span>
                        </td>

                        <td className="p-3 text-right font-bold text-[#101828] dark:text-slate-100 tabular-nums whitespace-nowrap">
                          {formatCurrency(item.valorPrevistoAjustado)}
                        </td>

                        <td className="p-3 text-center whitespace-nowrap">
                          {item.numerosNFSE.length > 0 ? (
                            <span className="px-2 py-0.5 text-[11px] font-mono font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 rounded-md border border-blue-200 dark:border-blue-800">
                              #{item.numerosNFSE.join(', ')}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 rounded-md">
                              Sem NF
                            </span>
                          )}
                        </td>

                        <td className="p-3 text-right font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {formatCurrency(item.valorBrutoEmitidoTotal)}
                        </td>

                        <td className={`p-3 text-right tabular-nums whitespace-nowrap ${diffColorClass}`}>
                          {isPendenteSemNF ? (
                            <span className="text-amber-600 dark:text-amber-400 font-bold">
                              Pendente ({formatCurrency(item.diferenca)})
                            </span>
                          ) : (
                            item.diferenca > 0 ? `+${formatCurrency(item.diferenca)}` : formatCurrency(item.diferenca)
                          )}
                        </td>

                        <td className="p-3 whitespace-nowrap">
                          {getStatusBadge(item)}
                        </td>

                        <td className="p-3 text-[#526175] dark:text-slate-300 whitespace-nowrap">
                          {item.responsavel}
                        </td>

                        <td className="p-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => setSelectedItemForDetails(item)}
                              title="Visualizar Painel Comparativo (Previsto vs. Emitido)"
                              className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/80 rounded-lg transition cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {canEdit && (
                              <button
                                onClick={() => setSelectedItemForVincular(item)}
                                title={item.nfsEIds.length > 0 ? "Desvincular NFS-e" : "Vincular NFS-e"}
                                className={`p-1.5 rounded-lg transition cursor-pointer ${
                                  item.nfsEIds.length > 0 
                                    ? "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/80" 
                                    : "text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                }`}
                              >
                                {item.nfsEIds.length > 0 ? <Unlink className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                              </button>
                            )}

                            {canEdit && (
                              <button
                                onClick={() => setSelectedItemForTratar(item)}
                                title="Tratar Divergência"
                                className="p-1.5 text-[#FB6F08] hover:bg-[#FB6F08]/15 rounded-lg transition cursor-pointer"
                              >
                                <ShieldCheck className="w-4 h-4" />
                              </button>
                            )}

                            <button
                              onClick={() => setSelectedItemForHistorico(item)}
                              title="Ver Histórico de Auditoria"
                              className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
                            >
                              <History className="w-4 h-4" />
                            </button>

                            {item.situacao === 'Tratado' && canEdit && (
                              <button
                                onClick={() => onReopenItem(item.id)}
                                title="Reabrir Divergência"
                                className="px-2 py-1 text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 transition cursor-pointer"
                              >
                                Reabrir
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

      </div>

      {/* Modals */}
      <ConciliacaoDetalhesModal
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
        item={selectedItemForDetails}
        onOpenTratarModal={(i) => {
          setSelectedItemForDetails(null);
          setSelectedItemForTratar(i);
        }}
        onOpenVincularModal={(i) => {
          setSelectedItemForDetails(null);
          setSelectedItemForVincular(i);
        }}
        onOpenHistoricoModal={(i) => {
          setSelectedItemForDetails(null);
          setSelectedItemForHistorico(i);
        }}
        canEdit={canEdit}
      />

      <ConciliacaoTratarModal
        isOpen={!!selectedItemForTratar}
        onClose={() => setSelectedItemForTratar(null)}
        item={selectedItemForTratar}
        currentProfile={currentProfile}
        onSaveTreatment={(id, data) => {
          onTreatDivergence(id, data);
        }}
      />

      <ConciliacaoVincularModal
        isOpen={!!selectedItemForVincular}
        onClose={() => setSelectedItemForVincular(null)}
        item={selectedItemForVincular}
        todasNotasFiscais={notasFiscais}
        todosItensConciliacao={items}
        onSaveVincular={(id, selectedNfIds, justificativa) => {
          onLinkNFSE(id, selectedNfIds, justificativa);
        }}
      />

      <ConciliacaoHistoricoModal
        isOpen={!!selectedItemForHistorico}
        onClose={() => setSelectedItemForHistorico(null)}
        item={selectedItemForHistorico}
      />

    </div>
  );
};
