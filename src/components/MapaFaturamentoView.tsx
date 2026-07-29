import React, { useState, useMemo } from 'react';
import { 
  Map, 
  Info, 
  Calendar, 
  User, 
  Clock, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  X, 
  Layers, 
  Activity, 
  ShieldCheck, 
  DollarSign, 
  Users, 
  Briefcase, 
  FileSpreadsheet,
  AlertTriangle,
  ChevronRight,
  Sparkles,
  HelpCircle,
  Eye,
  Target
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { LINHAS_FATURAVEIS_MOCK } from './mapa/mockData';
import { LinhaFaturavel, FiltrosMapa } from './mapa/types';
import { MapaFiltros } from './mapa/MapaFiltros';
import { MapaTabela } from './mapa/MapaTabela';
import { MapaDetalhesModal } from './mapa/MapaDetalhesModal';
import { ModalExcelFeedback, ModalComposicao, ModalPendencias } from './mapa/MapaAcoesModais';

interface MapaFaturamentoViewProps {
  competencia?: string;
}

interface IndicadorKPI {
  id: string;
  titulo: string;
  valor: string;
  subtitulo: string;
  icone: React.ElementType;
  corIcone: string;
  bgIcone: string;
  definicao: string;
  origem: string;
  formula: string;
  competenciaUtilizada: string;
  ultimaAtualizacao: string;
}

export const MapaFaturamentoView: React.FC<MapaFaturamentoViewProps> = ({
  competencia = '07/2026',
}) => {
  const [selectedKpiForDetails, setSelectedKpiForDetails] = useState<IndicadorKPI | null>(null);
  const [selectedLinha, setSelectedLinha] = useState<LinhaFaturavel | null>(null);
  const [showExcelModal, setShowExcelModal] = useState<boolean>(false);
  const [showComposicaoModal, setShowComposicaoModal] = useState<boolean>(false);
  const [showPendenciasModal, setShowPendenciasModal] = useState<boolean>(false);

  const [filtros, setFiltros] = useState<FiltrosMapa>({
    competencia: 'todas',
    empresaEmissora: 'Todas',
    cliente: 'Todos',
    contrato: 'Todos',
    tipoServico: 'Todos',
    municipioEmissor: 'Todos',
    situacao: 'Todas',
    somenteComPendencia: false,
    somenteAlteradosAposValidacao: false,
    buscaTextual: '',
  });

  const todasCompetencias = useMemo(() => Array.from(new Set(LINHAS_FATURAVEIS_MOCK.map(l => l.competencia))), []);
  const empresasEmissoras = useMemo(() => Array.from(new Set(LINHAS_FATURAVEIS_MOCK.map(l => l.empresaEmissora))), []);
  const municipiosEmissores = useMemo(() => Array.from(new Set(LINHAS_FATURAVEIS_MOCK.map(l => l.municipioEmissor))), []);
  const clientesDisponiveis = useMemo(() => Array.from(new Set(LINHAS_FATURAVEIS_MOCK.map(l => l.cliente))), []);
  const contratosDisponiveis = useMemo(() => Array.from(new Set(LINHAS_FATURAVEIS_MOCK.map(l => l.contrato))), []);

  const linhasFiltradas = useMemo(() => {
    return LINHAS_FATURAVEIS_MOCK.filter(l => {
      if (filtros.competencia !== 'todas' && l.competencia !== filtros.competencia) return false;
      if (filtros.empresaEmissora !== 'Todas' && l.empresaEmissora !== filtros.empresaEmissora) return false;
      if (filtros.cliente !== 'Todos' && l.cliente !== filtros.cliente) return false;
      if (filtros.contrato !== 'Todos' && l.contrato !== filtros.contrato) return false;
      if (filtros.tipoServico !== 'Todos' && l.tipoServico !== filtros.tipoServico) return false;
      if (filtros.municipioEmissor !== 'Todos' && l.municipioEmissor !== filtros.municipioEmissor) return false;
      if (filtros.situacao !== 'Todas' && l.situacao !== filtros.situacao) return false;
      if (filtros.somenteComPendencia && !l.comPendencia && l.situacao !== 'Com pendência') return false;
      if (filtros.somenteAlteradosAposValidacao && !l.alteradoAposValidacao) return false;
      if (filtros.buscaTextual) {
        const query = filtros.buscaTextual.toLowerCase();
        const match = l.cliente.toLowerCase().includes(query) ||
          l.contrato.toLowerCase().includes(query) ||
          l.servico.toLowerCase().includes(query) ||
          l.municipioEmissor.toLowerCase().includes(query) ||
          l.codigoGCin.toLowerCase().includes(query);
        if (!match) return false;
      }
      return true;
    });
  }, [filtros]);

  const handleResetFiltros = () => {
    setFiltros({
      competencia: 'todas',
      empresaEmissora: 'Todas',
      cliente: 'Todos',
      contrato: 'Todos',
      tipoServico: 'Todos',
      municipioEmissor: 'Todos',
      situacao: 'Todas',
      somenteComPendencia: false,
      somenteAlteradosAposValidacao: false,
      buscaTextual: '',
    });
  };

  const totalRecorrenteGrid = useMemo(() => linhasFiltradas.reduce((acc, l) => acc + l.valorRecorrente, 0), [linhasFiltradas]);
  const totalFixasGrid = useMemo(() => linhasFiltradas.reduce((acc, l) => acc + l.movimentacaoFixa, 0), [linhasFiltradas]);
  const totalEventuaisGrid = useMemo(() => linhasFiltradas.reduce((acc, l) => acc + l.movimentacaoEventual, 0), [linhasFiltradas]);
  const totalExtrasGrid = useMemo(() => linhasFiltradas.reduce((acc, l) => acc + l.servicoExtra, 0), [linhasFiltradas]);
  const totalAjustadoGrid = useMemo(() => linhasFiltradas.reduce((acc, l) => acc + l.previstoAjustado, 0), [linhasFiltradas]);

  const totalLinhasGrid = linhasFiltradas.length;
  const contratosAtivosGrid = useMemo(() => new Set(linhasFiltradas.map(l => l.contrato)).size, [linhasFiltradas]);
  const linhasValidadasGrid = useMemo(() => linhasFiltradas.filter(l => l.situacao === 'Validado pelo Faturamento' || l.situacao === 'Fechado para emissão').length, [linhasFiltradas]);
  const linhasPendenciaGrid = useMemo(() => linhasFiltradas.filter(l => l.comPendencia || l.situacao === 'Com pendência').length, [linhasFiltradas]);
  const prontidaoGrid = totalLinhasGrid > 0 ? ((linhasValidadasGrid / totalLinhasGrid) * 100).toFixed(1).replace('.', ',') : '0,0';

  // Competência anterior calculada a partir de 07/2026
  const competenciaAnterior = '06/2026';

  // Situação do mapa (Requisito: Nesta primeira etapa, use “Em preparação”)
  const situacaoAtual = 'Em preparação';

  // Todas as possíveis situações para demonstração visual
  const todasSituacoes = [
    { label: 'Em preparação', status: 'atual', cor: 'bg-blue-500 text-white dark:bg-blue-600', border: 'border-blue-500' },
    { label: 'Aguardando análise', status: 'futuro', cor: 'bg-slate-100 dark:bg-slate-800 text-slate-500', border: 'border-slate-300 dark:border-slate-700' },
    { label: 'Com pendências', status: 'futuro', cor: 'bg-slate-100 dark:bg-slate-800 text-slate-500', border: 'border-slate-300 dark:border-slate-700' },
    { label: 'Validado pelo Faturamento', status: 'futuro', cor: 'bg-slate-100 dark:bg-slate-800 text-slate-500', border: 'border-slate-300 dark:border-slate-700' },
    { label: 'Fechado para emissão', status: 'futuro', cor: 'bg-slate-100 dark:bg-slate-800 text-slate-500', border: 'border-slate-300 dark:border-slate-700' },
    { label: 'Alterado após validação', status: 'inativo', cor: 'bg-slate-100 dark:bg-slate-800 text-slate-400', border: 'border-dashed border-slate-300 dark:border-slate-800' },
    { label: 'Reaberto', status: 'inativo', cor: 'bg-slate-100 dark:bg-slate-800 text-slate-400', border: 'border-dashed border-slate-300 dark:border-slate-800' },
  ];

  // Dados dos 12 Indicadores com descrições detalhadas (Requisito 4 e 5)
  const indicadoresList: IndicadorKPI[] = [
    {
      id: 'clientes-previstos',
      titulo: 'Clientes previstos',
      valor: '48',
      subtitulo: 'Tomadores com faturamento no mês',
      icone: Users,
      corIcone: 'text-blue-600 dark:text-blue-400',
      bgIcone: 'bg-blue-50 dark:bg-blue-950/40',
      definicao: 'Quantidade total de clientes tomadores de serviço cadastrados e ativos que possuem previsão de faturamento na competência atual.',
      origem: 'GCin - Cadastro Central de Clientes',
      formula: 'Contagem de CNPJ/CPF distintos com contratos ou serviços eventuais na competência.',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'contratos-ativos',
      titulo: 'Contratos ativos',
      valor: `${contratosAtivosGrid}`,
      subtitulo: 'Instrumentos vigentes filtrados',
      icone: FileText,
      corIcone: 'text-indigo-600 dark:text-indigo-400',
      bgIcone: 'bg-indigo-50 dark:bg-indigo-950/40',
      definicao: 'Total de instrumentos contratuais vigentes e não suspensos com geração de receita programada.',
      origem: 'GCin - Módulo de Gestão de Contratos',
      formula: 'Contagem de contratos com status = "Ativo" no período de competência.',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'linhas-faturaveis',
      titulo: 'Linhas faturáveis',
      valor: `${totalLinhasGrid}`,
      subtitulo: 'Itens de serviço a serem emitidos',
      icone: Layers,
      corIcone: 'text-violet-600 dark:text-violet-400',
      bgIcone: 'bg-violet-50 dark:bg-violet-950/40',
      definicao: 'Quantidade individualizada de serviços (postos, mão de obra, vigilância, limpeza, facilidades) que gerarão notas fiscais separadas ou unificadas.',
      origem: 'GCin - Detalhamento de Itens Contratuais',
      formula: 'Soma das linhas ativas por contrato + itens de serviços eventuais aprovados.',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'valor-recorrente',
      titulo: 'Valor recorrente',
      valor: formatCurrency(totalRecorrenteGrid),
      subtitulo: 'Base contratual fixa filtrada',
      icone: DollarSign,
      corIcone: 'text-emerald-600 dark:text-emerald-400',
      bgIcone: 'bg-emerald-50 dark:bg-emerald-950/40',
      definicao: 'Soma das linhas contratuais ativas na competência, antes das movimentações e dos serviços extras.',
      origem: 'GCin - Faturamento Recorrente',
      formula: 'Σ (Valor mensal fixo das linhas de contrato vigentes na competência).',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'movimentacoes-fixas',
      titulo: 'Movimentações fixas',
      valor: `${totalFixasGrid >= 0 ? '+' : ''} ${formatCurrency(totalFixasGrid)}`,
      subtitulo: 'Aditivos e reajustes consolidados',
      icone: TrendingUp,
      corIcone: 'text-blue-600 dark:text-blue-400',
      bgIcone: 'bg-blue-50 dark:bg-blue-950/40',
      definicao: 'Ajustes de caráter permanente ou periódico aplicados à base contratual, tais como reajustes anuais de índice (IGP-M/IPCA), acréscimos por revisão de escopo ou descontos contratuais definitivos.',
      origem: 'GCin - Módulo de Aditivos e Movimentações',
      formula: 'Σ (Acréscimos fixos aprovados) − Σ (Descontos fixos contratuais).',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'movimentacoes-eventuais',
      titulo: 'Movimentações eventuais',
      valor: `${totalEventuaisGrid >= 0 ? '+' : ''} ${formatCurrency(totalEventuaisGrid)}`,
      subtitulo: 'Medições e glosas da competência',
      icone: Activity,
      corIcone: 'text-amber-600 dark:text-amber-400',
      bgIcone: 'bg-amber-50 dark:bg-amber-950/40',
      definicao: 'Ajustes temporários referentes exclusivamente ao mês corrente, como faltas não cobertas, coberturas de férias, plantões extras e glosas operacionais aplicadas pelos clientes.',
      origem: 'GCin - Apuração Operacional e Ponto',
      formula: 'Σ (Acréscimos eventuais de medição) − Σ (Descontos e glosas eventuais do período).',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'servicos-extras',
      titulo: 'Serviços extras',
      valor: formatCurrency(totalExtrasGrid),
      subtitulo: 'Demandas eventuais aprovadas',
      icone: Briefcase,
      corIcone: 'text-orange-600 dark:text-orange-400',
      bgIcone: 'bg-orange-50 dark:bg-orange-950/40',
      definicao: 'Serviços sob demanda ou sem vínculo contratual fixo (ex.: escolta especial, limpeza pós-obra, consultoria pontual) devidamente aprovados para faturamento na competência.',
      origem: 'GCin, e-mail ou análise de demandas eventuais',
      formula: 'Σ (Valor de serviços eventuais com status = "Validado" ou "Aprovado").',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'faturamento-previsto-ajustado',
      titulo: 'Faturamento previsto ajustado',
      valor: formatCurrency(totalAjustadoGrid),
      subtitulo: 'Projeção total para emissão',
      icone: Target,
      corIcone: 'text-[#FB6F08]',
      bgIcone: 'bg-orange-50 dark:bg-orange-950/50',
      definicao: 'Valor recorrente acrescido ou reduzido pelas movimentações da competência e pelos serviços extras validados.',
      origem: 'Nexo Fiscal - Motor de Projeção Contratual',
      formula: 'Valor Recorrente + Movimentações Fixas + Movimentações Eventuais + Serviços Extras Validados.',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'variacao-mes-anterior',
      titulo: 'Variação contra o mês anterior',
      valor: '+5,8%',
      subtitulo: '+ R$ 49.500,00 vs 06/2026',
      icone: TrendingUp,
      corIcone: 'text-emerald-600 dark:text-emerald-400',
      bgIcone: 'bg-emerald-50 dark:bg-emerald-950/40',
      definicao: 'Diferença percentual e nominal entre a projeção do faturamento ajustado da competência atual e o faturamento emitido consolidado do mês anterior.',
      origem: 'Nexo Fiscal - Análise Comparativa de Competências',
      formula: '((Faturamento Previsto Ajustado Atual − Faturamento Emitido Anterior) / Faturamento Emitido Anterior) × 100.',
      competenciaUtilizada: `${competencia} vs ${competenciaAnterior}`,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'linhas-validadas',
      titulo: 'Linhas validadas',
      valor: `${linhasValidadasGrid}`,
      subtitulo: `${totalLinhasGrid > 0 ? Math.round((linhasValidadasGrid / totalLinhasGrid) * 100) : 0}% do total de linhas`,
      icone: CheckCircle2,
      corIcone: 'text-emerald-600 dark:text-emerald-400',
      bgIcone: 'bg-emerald-50 dark:bg-emerald-950/40',
      definicao: 'Quantidade de linhas de serviço que já tiveram seus valores, medições e tributação conferidos e aprovados pela equipe de Faturamento.',
      origem: 'Nexo Fiscal - Checklist de Validação',
      formula: 'Contagem de linhas de serviço onde Status de Validação = "Validado".',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'linhas-pendencia',
      titulo: 'Linhas com pendência',
      valor: `${linhasPendenciaGrid}`,
      subtitulo: 'Aguardando conferência ou medição',
      icone: AlertTriangle,
      corIcone: 'text-amber-600 dark:text-amber-400',
      bgIcone: 'bg-amber-50 dark:bg-amber-950/40',
      definicao: 'Linhas contratuais ou eventuais que apresentam divergência de medição, falta de aprovação do cliente ou documentação fiscal pendente para autorização.',
      origem: 'Nexo Fiscal - Central de Pendências e Divergências',
      formula: 'Total de Linhas Faturáveis − Linhas Validadas.',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
    {
      id: 'prontidao-faturamento',
      titulo: 'Prontidão para faturamento',
      valor: `${prontidaoGrid}%`,
      subtitulo: 'Índice de liberação para emissão',
      icone: ShieldCheck,
      corIcone: 'text-blue-600 dark:text-blue-400',
      bgIcone: 'bg-blue-50 dark:bg-blue-950/40',
      definicao: 'Quantidade de linhas validadas dividida pela quantidade total de linhas faturáveis.',
      origem: 'Nexo Fiscal - Indicador de Eficiência Operacional',
      formula: '(Linhas Validadas / Linhas Faturáveis) × 100.',
      competenciaUtilizada: competencia,
      ultimaAtualizacao: '27/07/2026 08:15',
    },
  ];

  // Registros fictícios de Últimas alterações recebidas (Requisito 8 - Somente Leitura)
  const ultimasAlteracoes = [
    {
      id: 'alt-1',
      dataHora: '27/07/2026 14:10',
      cliente: 'Condomínio Solar das Águas',
      tipoAlteracao: 'Acréscimo eventual (cobertura plantão)',
      competenciaEfeito: competencia,
      valorAnterior: 14200.00,
      valorNovo: 15600.00,
      origem: 'GCin - Módulo de Ponto',
      usuarioGCin: 'Carlos Eduardo Santos',
    },
    {
      id: 'alt-2',
      dataHora: '27/07/2026 11:45',
      cliente: 'Edifício Centro Empresarial Vitória',
      tipoAlteracao: 'Serviço extra validado (limpeza fachada)',
      competenciaEfeito: competencia,
      valorAnterior: 0.00,
      valorNovo: 4500.00,
      origem: 'e-mail (análise manual)',
      usuarioGCin: 'Mariana Silva',
    },
    {
      id: 'alt-3',
      dataHora: '26/07/2026 16:30',
      cliente: 'Shopping Boulevard Litoral',
      tipoAlteracao: 'Glosa eventual (desconto de medição)',
      competenciaEfeito: competencia,
      valorAnterior: 48000.00,
      valorNovo: 46200.00,
      origem: 'GCin - Apuração Operacional',
      usuarioGCin: 'Sistema Automático',
    },
    {
      id: 'alt-4',
      dataHora: '25/07/2026 09:15',
      cliente: 'Residencial Parque das Enseadas',
      tipoAlteracao: 'Reajuste de índice (IGP-M anual)',
      competenciaEfeito: competencia,
      valorAnterior: 22000.00,
      valorNovo: 23100.00,
      origem: 'GCin - Contratos',
      usuarioGCin: 'Ana Paula Santos',
    },
    {
      id: 'alt-5',
      dataHora: '24/07/2026 15:20',
      cliente: 'Transportadora Atlântica Sul',
      tipoAlteracao: 'Inclusão de linha de serviço (CFTV)',
      competenciaEfeito: competencia,
      valorAnterior: 31500.00,
      valorNovo: 34500.00,
      origem: 'GCin - Contratos',
      usuarioGCin: 'Carlos Eduardo Santos',
    },
  ];

  return (
    <div className="space-y-6 pb-14 transition-colors animate-fade-in">
      
      {/* 1. CABEÇALHO DA PÁGINA (Requisito 2) */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="p-2 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl flex items-center justify-center">
                <Map className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#101828] dark:text-slate-100 tracking-tight">
                Mapa de Faturamento
              </h1>
              <span className="px-3 py-1 text-xs font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800 rounded-full flex items-center gap-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse"></span>
                Situação: {situacaoAtual}
              </span>
            </div>
            
            <p className="text-xs sm:text-sm font-medium text-[#526175] dark:text-slate-400 max-w-3xl leading-relaxed">
              Validação do cenário contratual e projeção dos valores a faturar por competência.
            </p>

            {/* Aviso: Dados simulados para validação do protótipo */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-medium mt-1">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span><strong>Aviso:</strong> Dados simulados para validação do protótipo. (Etapa inicial de modelagem sem conexões externas).</span>
            </div>
          </div>

          {/* Ações e Resumo de Metadados Rápidos */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3.5 shrink-0 w-full lg:w-auto">
            {/* Ações do Cabeçalho (Requisito 1) */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => setShowComposicaoModal(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#101828] dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border border-slate-200 dark:border-slate-700 shadow-2xs"
              >
                <DollarSign className="w-3.5 h-3.5 text-[#FB6F08]" />
                <span>Visualizar composição</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPendenciasModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-950 text-amber-900 dark:text-amber-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border border-amber-300 dark:border-amber-800 shadow-2xs"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Pendências do mapa</span>
              </button>

              <button
                type="button"
                onClick={() => setShowExcelModal(true)}
                title="O relatório incluirá resumo, linhas faturáveis, movimentações, serviços extras, pendências e dicionário de dados."
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Exportar Excel</span>
              </button>
            </div>

            {/* Resumo de Metadados Rápidos */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-900/80 p-3.5 sm:p-4 rounded-2xl border border-[#DDE3EA] dark:border-slate-800 shrink-0 w-full">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Competência</span>
                <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">{competencia}</strong>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-medium">+5,8% vs {competenciaAnterior}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Última Atualização</span>
                <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 block mt-0.5">27/07/2026</strong>
                <span className="text-[10px] text-[#526175] dark:text-slate-400 block">às 14:30 (v1.4)</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Fonte Principal</span>
                <strong className="text-xs font-bold text-blue-600 dark:text-blue-400 block mt-0.5">GCin</strong>
                <span className="text-[10px] text-[#526175] dark:text-slate-400 block">342 registros</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Responsável</span>
                <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 block mt-0.5 truncate max-w-[120px]" title="Mariana Silva">Mariana Silva</strong>
                <span className="text-[10px] text-[#526175] dark:text-slate-400 block">Analista Fatur.</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. SITUAÇÃO DO MAPA - LINHA DO TEMPO VISUAL (Requisito 7) */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#101828] dark:text-slate-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#FB6F08]" />
            Estágio da Validação e Situação do Mapa
          </h2>
          <span className="text-xs text-[#526175] dark:text-slate-400 italic">
            Etapa atual do fluxo operacional no Nexo Fiscal
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {todasSituacoes.map((item, idx) => {
            const isAtual = item.status === 'atual';
            const isInativo = item.status === 'inativo';
            return (
              <div 
                key={idx}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center justify-center transition ${
                  isAtual
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 dark:border-blue-400 shadow-sm'
                    : isInativo
                    ? 'bg-slate-50/50 dark:bg-slate-900/30 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 opacity-60'
                    : 'bg-white dark:bg-slate-900/50 border-[#DDE3EA] dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1 mb-1">
                  <span className={`w-2 h-2 rounded-full ${isAtual ? 'bg-blue-600 dark:bg-blue-400 animate-pulse' : isInativo ? 'bg-slate-300 dark:bg-slate-700' : 'bg-slate-400 dark:bg-slate-600'}`}></span>
                  <span className={`text-[10px] font-bold uppercase tracking-tight ${isAtual ? 'text-blue-700 dark:text-blue-300' : 'text-slate-500'}`}>
                    {isAtual ? 'Estágio Atual' : isInativo ? 'Exceção' : `Etapa ${idx + 1}`}
                  </span>
                </div>
                <span className={`text-xs font-bold leading-tight ${isAtual ? 'text-[#101828] dark:text-white font-extrabold' : ''}`}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. CONTEXTO DE AUDITORIA - PAINEL "INFORMAÇÕES DO MAPA" (Requisito 3) */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DDE3EA] dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#FB6F08]" />
              Informações do mapa (Contexto de Auditoria)
            </h2>
            <p className="text-xs text-[#526175] dark:text-slate-400 mt-0.5">
              Parâmetros de rastreabilidade, origens de dados e responsabilidade técnica pela consolidação da competência.
            </p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-[#526175] dark:text-slate-300 rounded-lg shrink-0">
            Passe o mouse ou clique no ícone <Info className="w-3 h-3 inline text-[#FB6F08] ml-0.5" /> para ver a descrição
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          
          {/* 1. Fonte dos contratos */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Fonte dos contratos</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Origem oficial dos contratos e linhas de cobrança recorrente cadastrados na Condonal." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">GCin</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Módulo Central de Contratos</span>
          </div>

          {/* 2. Fonte das movimentações */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Fonte das movimentações</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Registros de acréscimos, descontos, glosas e aditivos temporários ou definitivos lançados no período." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">GCin</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Aditivos e Apuração Operacional</span>
          </div>

          {/* 3. Fonte dos serviços extras */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Fonte dos serviços extras</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Serviços eventuais sob demanda capturados no sistema, solicitações formais via e-mail ou análises da equipe de faturamento." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">GCin, e-mail ou análise</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Multi-canal de captura eventual</span>
          </div>

          {/* 4. Competência de referência */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Competência de ref.</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Mês e ano fiscal de referência para a apuração contábil e faturamento das notas." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">{competencia}</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Período de apuração</span>
          </div>

          {/* 5. Data da última sincronização simulada */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Última sinc. simulada</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Momento exato em que o Nexo Fiscal consolidou e validou os dados recebidos das fontes contratuais." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">27/07/2026 às 08:15</strong>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">Sincronizado com sucesso</span>
          </div>

          {/* 6. Quantidade de registros recebidos */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Registros recebidos</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Total somado de linhas contratuais faturáveis e movimentações operacionais importadas para a competência." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">342 registros</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">310 linhas + 32 movimentações</span>
          </div>

          {/* 7. Versão dos dados */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Versão dos dados</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Código de controle de versão da consolidação do mapa para fins de auditoria histórica e governança." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">2026.07.rev4</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">4ª revisão consolidada</span>
          </div>

          {/* 8. Usuário responsável */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Usuário responsável</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Colaborador designado pelo perfil Faturamento para supervisionar as análises e conferências desta competência." 
              />
            </div>
            <strong className="text-sm font-bold text-[#101828] dark:text-slate-100">Mariana Silva</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Analista de Faturamento Sr.</span>
          </div>

          {/* 9. Situação da validação */}
          <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-blue-800 dark:text-blue-300">Situação da validação</span>
              <Info 
                className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 cursor-help transition hover:scale-110" 
                title="Estágio atual no ciclo de aprovação operacional antes do envio em lote para emissão de NFS-e." 
              />
            </div>
            <strong className="text-sm font-bold text-blue-900 dark:text-blue-200">{situacaoAtual}</strong>
            <span className="text-[10px] text-blue-700 dark:text-blue-400 mt-1 font-semibold">Conferência inicial em andamento</span>
          </div>

          {/* 10. Data do fechamento, quando existir */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#526175] dark:text-slate-400">Data do fechamento</span>
              <Info 
                className="w-3.5 h-3.5 text-[#FB6F08] cursor-help transition hover:scale-110" 
                title="Data em que a conferência do mapa é encerrada e travada para modificações e ajustes." 
              />
            </div>
            <strong className="text-sm font-bold text-[#526175] dark:text-slate-400 italic">Pendente de fechamento</strong>
            <span className="text-[10px] text-[#526175] dark:text-slate-500 mt-1">Previsto após validação final</span>
          </div>

        </div>
      </div>

      {/* 4. MEMÓRIA DE CÁLCULO - PAINEL VISUAL "COMPOSIÇÃO DO FATURAMENTO PREVISTO" (Requisito 6) */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DDE3EA] dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 rounded-lg">
                <DollarSign className="w-4 h-4" />
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#101828] dark:text-slate-100">
                Composição do faturamento previsto
              </h2>
            </div>
            <p className="text-xs text-[#526175] dark:text-slate-400 mt-1">
              Demonstrativo matemático e visual da transição da base recorrente até o faturamento previsto ajustado na competência <strong>{competencia}</strong>.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[#101828] dark:text-slate-200">
            <span>Precisão Aritmética:</span>
            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-sans">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Validada
            </span>
          </div>
        </div>

        {/* Tabela / Waterfall da Memória de Cálculo */}
        <div className="space-y-3">
          
          {/* Linha 1: Valor Recorrente (Base) */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-sm shrink-0">
                (+)
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101828] dark:text-slate-100">Valor recorrente (Base Contratual)</h3>
                <p className="text-xs text-[#526175] dark:text-slate-400">Soma das 310 linhas contratuais ativas na competência antes de ajustes</p>
              </div>
            </div>
            <div className="text-right sm:text-right flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-[#526175] dark:text-slate-400 block sm:hidden">Valor parcela:</span>
              <strong className="text-base font-extrabold text-[#101828] dark:text-white tabular-nums">R$ 850.000,00</strong>
              <span className="text-[11px] text-[#526175] dark:text-slate-400 hidden sm:block">94,4% da base total</span>
            </div>
          </div>

          {/* Linhas intermediárias de acréscimos e descontos em Grid ou Lista */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-0 sm:pl-4 border-l-0 sm:border-l-2 border-slate-200 dark:border-slate-800">
            
            {/* (+) Acréscimos fixos */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                  +
                </span>
                <div>
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 block">Acréscimos fixos</span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400">Reajustes contratuais e aditivos de escopo</span>
                </div>
              </div>
              <strong className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">+ R$ 15.000,00</strong>
            </div>

            {/* (-) Descontos fixos */}
            <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center font-bold text-xs shrink-0">
                  −
                </span>
                <div>
                  <span className="text-xs font-bold text-rose-900 dark:text-rose-300 block">Descontos fixos</span>
                  <span className="text-[10px] text-rose-700 dark:text-rose-400">Descontos contratuais definitivos em apuração</span>
                </div>
              </div>
              <strong className="text-sm font-bold text-rose-700 dark:text-rose-400 tabular-nums">− R$ 5.000,00</strong>
            </div>

            {/* (+) Acréscimos eventuais */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                  +
                </span>
                <div>
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 block">Acréscimos eventuais</span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400">Férias cobertas, plantões extras e adicionais</span>
                </div>
              </div>
              <strong className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">+ R$ 12.000,00</strong>
            </div>

            {/* (-) Descontos e glosas eventuais */}
            <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center font-bold text-xs shrink-0">
                  −
                </span>
                <div>
                  <span className="text-xs font-bold text-rose-900 dark:text-rose-300 block">Descontos e glosas eventuais</span>
                  <span className="text-[10px] text-rose-700 dark:text-rose-400">Glosas de medição e faltas não cobertas</span>
                </div>
              </div>
              <strong className="text-sm font-bold text-rose-700 dark:text-rose-400 tabular-nums">− R$ 8.000,00</strong>
            </div>

          </div>

          {/* (+) Serviços extras validados */}
          <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-900/70 text-[#FB6F08] flex items-center justify-center font-bold text-sm shrink-0">
                (+)
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101828] dark:text-slate-100">Serviços extras validados</h3>
                <p className="text-xs text-[#526175] dark:text-slate-400">12 demandas pontuais sem vínculo contratual fixo aprovadas na competência</p>
              </div>
            </div>
            <div className="text-right sm:text-right flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-orange-200 dark:border-orange-900/50">
              <span className="text-[11px] text-[#526175] dark:text-slate-400 block sm:hidden">Valor parcela:</span>
              <strong className="text-base font-bold text-[#FB6F08] tabular-nums">+ R$ 36.000,00</strong>
              <span className="text-[10px] font-bold text-orange-700 dark:text-orange-400 hidden sm:block">100% conferido</span>
            </div>
          </div>

          {/* (=) TOTAL: Faturamento Previsto Ajustado */}
          <div className="p-5 rounded-3xl bg-[#101828] text-white dark:bg-slate-900 border border-slate-800 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-[#FB6F08] text-white flex items-center justify-center font-extrabold text-lg shrink-0 shadow-md">
                =
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FB6F08] block">Resultado da Projeção</span>
                <h3 className="text-lg sm:text-xl font-extrabold text-white">Faturamento previsto ajustado</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Valor final consolidado disponível para liberação e emissão de notas fiscais no período.
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right bg-slate-800/80 sm:bg-transparent p-3 sm:p-0 rounded-2xl border sm:border-0 border-slate-700">
              <span className="text-xs text-slate-300 block">Total Previsto:</span>
              <strong className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums block tracking-tight">
                R$ 900.000,00
              </strong>
              <span className="text-[11px] text-slate-400 mt-0.5 inline-block">
                850k + 15k - 5k + 12k - 8k + 36k
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 5. INDICADORES DO MAPA (Requisito 4 e 5) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#FB6F08]" />
              Indicadores da Competência ({competencia})
            </h2>
            <p className="text-xs text-[#526175] dark:text-slate-400 mt-0.5">
              Clique no ícone <Info className="w-3.5 h-3.5 inline text-[#FB6F08]" /> de qualquer cartão para visualizar a descrição técnica, fórmula, origem e atualização.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#526175] dark:text-slate-400 bg-white dark:bg-[#0c1322] px-3 py-1.5 rounded-xl border border-[#DDE3EA] dark:border-slate-800">
            <Sparkles className="w-3.5 h-3.5 text-[#FB6F08]" />
            <span>12 métricas consolidadas</span>
          </div>
        </div>

        {/* Grid dos 12 Indicadores */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {indicadoresList.map((kpi) => {
            const Icone = kpi.icone;
            const isDestaque = kpi.id === 'faturamento-previsto-ajustado';
            return (
              <div
                key={kpi.id}
                className={`bg-white dark:bg-[#0c1322] border rounded-3xl p-5 transition-all duration-200 flex flex-col justify-between shadow-2xs hover:shadow-md relative group ${
                  isDestaque 
                    ? 'border-[#FB6F08] ring-1 ring-[#FB6F08]/20 dark:ring-[#FB6F08]/30 bg-orange-50/20 dark:bg-orange-950/10' 
                    : 'border-[#DDE3EA] dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-2xl ${kpi.bgIcone} ${kpi.corIcone} transition-transform group-hover:scale-105`}>
                        <Icone className="w-5 h-5" />
                      </div>
                      <h3 className="text-xs font-bold text-[#526175] dark:text-slate-400 leading-tight">
                        {kpi.titulo}
                      </h3>
                    </div>

                    {/* Botão Ícone de Informação (Requisito 5) */}
                    <button
                      onClick={() => setSelectedKpiForDetails(kpi)}
                      title={`Ver detalhes e fórmula do indicador: ${kpi.titulo}`}
                      className="p-1.5 text-slate-400 hover:text-[#FB6F08] dark:hover:text-orange-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                      aria-label={`Informações sobre ${kpi.titulo}`}
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1 my-2">
                    <strong className={`text-xl sm:text-2xl font-extrabold tracking-tight block tabular-nums ${
                      isDestaque ? 'text-[#FB6F08]' : 'text-[#101828] dark:text-slate-100'
                    }`}>
                      {kpi.valor}
                    </strong>
                    <span className="text-[11px] font-medium text-[#526175] dark:text-slate-400 block leading-snug">
                      {kpi.subtitulo}
                    </span>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-[#526175] dark:text-slate-500">
                  <span className="truncate max-w-[150px]">Origem: {kpi.origem.split(' - ')[0]}</span>
                  <button 
                    onClick={() => setSelectedKpiForDetails(kpi)}
                    className="text-[#FB6F08] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    Fórmula <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. FILTROS OPERACIONAIS (Requisito 2) */}
      <MapaFiltros
        filtros={filtros}
        onChange={setFiltros}
        onReset={handleResetFiltros}
        totalRegistros={LINHAS_FATURAVEIS_MOCK.length}
        registrosFiltrados={linhasFiltradas.length}
        todasCompetencias={todasCompetencias}
        empresasEmissoras={empresasEmissoras}
        municipiosEmissores={municipiosEmissores}
        clientesDisponiveis={clientesDisponiveis}
        contratosDisponiveis={contratosDisponiveis}
      />

      {/* 7. TABELA "LINHAS FATURÁVEIS DA COMPETÊNCIA" (Requisito 3) */}
      <MapaTabela
        linhas={linhasFiltradas}
        onSelectLinha={setSelectedLinha}
      />

      {/* 8. AUDITORIA - QUADRO "ÚLTIMAS ALTERAÇÕES RECEBIDAS" (Requisito 8 - Somente Leitura) */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DDE3EA] dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 rounded-lg">
                <FileSpreadsheet className="w-4 h-4" />
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#101828] dark:text-slate-100">
                Últimas alterações recebidas
              </h2>
            </div>
            <p className="text-xs text-[#526175] dark:text-slate-400 mt-1">
              Registro histórico de auditoria das 5 movimentações e ajustes mais recentes consolidados para a competência.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-[#526175] dark:text-slate-300">
            <Eye className="w-3.5 h-3.5 text-[#FB6F08]" />
            <span>Quadro Somente Leitura</span>
          </div>
        </div>

        {/* Tabela de Alterações */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/50">
                <th className="py-3 px-3.5 rounded-l-xl">Data e Hora</th>
                <th className="py-3 px-3.5">Cliente (Tomador)</th>
                <th className="py-3 px-3.5">Tipo da Alteração</th>
                <th className="py-3 px-3.5 text-center">Competência</th>
                <th className="py-3 px-3.5 text-right">Valor Anterior</th>
                <th className="py-3 px-3.5 text-right">Valor Novo</th>
                <th className="py-3 px-3.5">Origem</th>
                <th className="py-3 px-3.5 rounded-r-xl">Usuário no GCin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {ultimasAlteracoes.map((item) => {
                const diff = item.valorNovo - item.valorAnterior;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-3.5 font-mono text-[#526175] dark:text-slate-400 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.dataHora}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 font-bold text-[#101828] dark:text-slate-200 max-w-[200px] truncate" title={item.cliente}>
                      {item.cliente}
                    </td>
                    <td className="py-3 px-3.5">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#101828] dark:text-slate-200 font-medium inline-block">
                        {item.tipoAlteracao}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-center font-bold text-blue-600 dark:text-blue-400">
                      {item.competenciaEfeito}
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono tabular-nums text-[#526175] dark:text-slate-400">
                      {formatCurrency(item.valorAnterior)}
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-bold tabular-nums">
                      <div className="flex items-center justify-end gap-1">
                        <span className={diff > 0 ? 'text-emerald-600 dark:text-emerald-400' : diff < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#101828] dark:text-slate-200'}>
                          {formatCurrency(item.valorNovo)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 text-[#526175] dark:text-slate-400 font-medium whitespace-nowrap">
                      {item.origem}
                    </td>
                    <td className="py-3 px-3.5 font-medium text-[#101828] dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.usuarioGCin}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-[#526175] dark:text-slate-400 gap-2">
          <span>Apresentando <strong>5 de 5</strong> alterações recentes simuladas para auditoria.</span>
          <span className="italic">Etapa restrita à validação conceitual do mapa. Nenhuma alteração é gravada no banco de dados.</span>
        </div>
      </div>

      {/* 7. MODAL / DRAWER DE DETALHES DO INDICADOR (Requisito 5) */}
      {selectedKpiForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-5 bg-slate-50 dark:bg-slate-900/80 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl ${selectedKpiForDetails.bgIcone} ${selectedKpiForDetails.corIcone}`}>
                  {React.createElement(selectedKpiForDetails.icone, { className: 'w-5 h-5' })}
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#FB6F08] block">
                    Ficha Técnica do Indicador
                  </span>
                  <h3 className="text-base font-bold text-[#101828] dark:text-slate-100">
                    {selectedKpiForDetails.titulo}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedKpiForDetails(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: As 5 propriedades obrigatórias (Requisito 5) */}
            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-left">
              
              {/* Valor Destaque */}
              <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#526175] dark:text-slate-400 block font-medium">Valor Consolidado na Competência:</span>
                  <strong className="text-2xl font-extrabold text-[#101828] dark:text-white tabular-nums">
                    {selectedKpiForDetails.valor}
                  </strong>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-[#FB6F08] shadow-2xs border border-orange-200 dark:border-orange-800">
                  {selectedKpiForDetails.competenciaUtilizada}
                </span>
              </div>

              {/* 1. Definição */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#FB6F08]" />
                  Definição Operacional
                </span>
                <p className="text-xs text-[#101828] dark:text-slate-200 leading-relaxed p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  {selectedKpiForDetails.definicao}
                </p>
              </div>

              {/* 2. Origem */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Origem dos Dados
                </span>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#101828] dark:text-slate-200">
                    {selectedKpiForDetails.origem}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                    Sincronizado
                  </span>
                </div>
              </div>

              {/* 3. Fórmula */}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Fórmula de Apuração
                </span>
                <div className="p-3 bg-slate-900 text-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-800 font-mono text-xs leading-relaxed">
                  {selectedKpiForDetails.formula}
                </div>
              </div>

              {/* 4. Competência Utilizada e 5. Última Atualização */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Competência Utilizada</span>
                  <strong className="text-xs font-bold text-[#101828] dark:text-slate-100 mt-0.5 block">
                    {selectedKpiForDetails.competenciaUtilizada}
                  </strong>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Última Atualização</span>
                  <strong className="text-xs font-bold text-[#101828] dark:text-slate-100 mt-0.5 block">
                    {selectedKpiForDetails.ultimaAtualizacao}
                  </strong>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-[#DDE3EA] dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedKpiForDetails(null)}
                className="px-5 py-2 text-xs font-bold text-white bg-[#101828] dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 rounded-xl transition cursor-pointer"
              >
                Fechar Ficha Técnica
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 9. MODAL DE DETALHES DA LINHA FATURÁVEL (Requisito 4 e 5) */}
      {selectedLinha && (
        <MapaDetalhesModal
          linha={selectedLinha}
          onClose={() => setSelectedLinha(null)}
        />
      )}

      {/* 10. MODAL AVISO EXCEL VISUAL (Requisito 1 e 8) */}
      {showExcelModal && (
        <ModalExcelFeedback
          onClose={() => setShowExcelModal(false)}
        />
      )}

      {/* 11. MODAL COMPOSIÇÃO CONSOLIDADA (Requisito 1) */}
      {showComposicaoModal && (
        <ModalComposicao
          linhas={LINHAS_FATURAVEIS_MOCK}
          competencia={competencia}
          onClose={() => setShowComposicaoModal(false)}
        />
      )}

      {/* 12. MODAL PENDÊNCIAS E ALERTAS DO MAPA (Requisito 1) */}
      {showPendenciasModal && (
        <ModalPendencias
          linhas={LINHAS_FATURAVEIS_MOCK}
          onSelectLinha={setSelectedLinha}
          onClose={() => setShowPendenciasModal(false)}
        />
      )}

    </div>
  );
};
