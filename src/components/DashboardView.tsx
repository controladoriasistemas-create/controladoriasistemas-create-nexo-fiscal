import React from 'react';
import { NotaFiscal, EmpresaEmissora, TipoServico } from '../types';
import { formatCurrency, calcularPercentualOperacional, STATUS_CONFIG, SERVICO_BADGE } from '../utils/formatters';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  FileCheck, 
  Target, 
  Clock, 
  AlertTriangle, 
  Building2, 
  CheckCircle2, 
  ShieldCheck,
  ChevronRight,
  Eye,
  Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';

interface DashboardViewProps {
  notasFiscais: NotaFiscal[];
  empresas: EmpresaEmissora[];
  competenciaAtual: string; // e.g. "07/2026"
  metaOperacional: number; // 85
  onNavigateEmissoes: () => void;
  onNavigatePendencias: () => void;
  onSelectNF: (nf: NotaFiscal) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  notasFiscais,
  empresas,
  competenciaAtual,
  metaOperacional,
  onNavigateEmissoes,
  onNavigatePendencias,
  onSelectNF,
}) => {
  const targetCompetencia = competenciaAtual === 'todas' ? '08/2026' : competenciaAtual;

  const getPrevComp = (comp: string) => {
    const [m, y] = comp.split('/').map(Number);
    if (!m || !y) return '06/2026';
    if (m === 1) return `12/${y - 1}`;
    return `${(m - 1).toString().padStart(2, '0')}/${y}`;
  };

  const prevCompetencia = getPrevComp(targetCompetencia);

  const nfsMesAtual = notasFiscais.filter((n) => n.competencia === targetCompetencia);
  const nfsMesAnterior = notasFiscais.filter((n) => n.competencia === prevCompetencia);

  const faturamentoBrutoAtual = nfsMesAtual
    .filter((n) => n.status === 'emitido')
    .reduce((acc, curr) => acc + curr.valorBruto, 0);

  const faturamentoLiquidoAtual = nfsMesAtual
    .filter((n) => n.status === 'emitido')
    .reduce((acc, curr) => acc + curr.valorLiquido, 0);

  const faturamentoBrutoAnterior = nfsMesAnterior
    .filter((n) => n.status === 'emitido')
    .reduce((acc, curr) => acc + curr.valorBruto, 0);

  const variacaoBruto = faturamentoBrutoAnterior > 0
    ? ((faturamentoBrutoAtual - faturamentoBrutoAnterior) / faturamentoBrutoAnterior) * 100
    : 0;

  const totalEmitidasCount = nfsMesAtual.filter((n) => n.status === 'emitido').length;
  const percentualEmitidas = calcularPercentualOperacional(totalEmitidasCount, nfsMesAtual.length);

  const nfsPendentesMes = nfsMesAtual.filter((n) => 
    n.status === 'previsto' || 
    n.status === 'aguardando medição' || 
    n.status === 'liberado para emissão' || 
    n.status === 'divergente'
  );

  const valorBrutoPendente = nfsPendentesMes.reduce((acc, curr) => acc + curr.valorBruto, 0);

  const alertasDivergencias = notasFiscais.filter((n) => 
    n.status === 'divergente' || n.status === 'aguardando medição' || n.status === 'liberado para emissão'
  );

  const mesesOrdenados = ['01/2026', '02/2026', '03/2026', '04/2026', '05/2026', '06/2026', '07/2026', '08/2026'];
  const chartMonthlyData = mesesOrdenados.map((comp) => {
    const list = notasFiscais.filter((n) => n.competencia === comp);
    const emitidas = list.filter((n) => n.status === 'emitido');
    const bruto = emitidas.reduce((a, c) => a + c.valorBruto, 0);
    const liquido = emitidas.reduce((a, c) => a + c.valorLiquido, 0);
    const prev = list.reduce((a, c) => a + c.valorBruto, 0);
    const taxaEmissao = calcularPercentualOperacional(emitidas.length, list.length);

    return {
      competencia: comp,
      'Faturamento Bruto': bruto,
      'Faturamento Líquido': liquido,
      'Previsto Total': prev,
      'Taxa de Emissão %': Math.round(taxaEmissao),
    };
  });

  const chartEmpresaData = empresas.map((emp) => {
    const empNfs = nfsMesAtual.filter((n) => n.empresaEmissoraId === emp.id && n.status === 'emitido');
    const bruto = empNfs.reduce((a, c) => a + c.valorBruto, 0);
    const count = empNfs.length;
    return {
      nome: emp.sigla,
      fullName: emp.nome,
      valorBruto: bruto,
      qtdNFs: count,
      cor: emp.corTag,
    };
  });

  const tiposServicoList: TipoServico[] = ['mão de obra', 'vigilância', 'CFTV', 'portaria', 'administração', 'outros'];
  const chartServicoData = tiposServicoList.map((tipo) => {
    const servNfs = nfsMesAtual.filter((n) => n.tipoServico === tipo && n.status === 'emitido');
    const bruto = servNfs.reduce((a, c) => a + c.valorBruto, 0);
    return {
      servico: tipo.toUpperCase(),
      valorBruto: bruto,
      qtd: servNfs.length,
    };
  });

  const COLORS_PIE = ['#1e40af', '#0284c7', '#7c3aed', '#059669', '#d97706', '#64748b'];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Title Banner */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 md:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-lg bg-[#FB6F08]/15 text-[#FB6F08] border border-[#FB6F08]/30">
              Competência de referência: {targetCompetencia}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#101828] dark:text-slate-100 tracking-tight">
            Visão Geral do Faturamento & Metas Fiscais
          </h1>
          <p className="text-xs md:text-sm text-[#526175] dark:text-slate-400 mt-0.5">
            Indicadores operacionais de notas fiscais de serviços em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onNavigatePendencias}
            className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#101828] dark:text-slate-200 border border-[#DDE3EA] dark:border-slate-800 text-xs font-semibold px-3.5 py-2 rounded-xl transition"
          >
            <AlertTriangle className="w-4 h-4 text-[#FB6F08]" />
            <span>Pendências ({alertasDivergencias.length})</span>
          </button>

          <button
            onClick={onNavigateEmissoes}
            className="flex items-center gap-2 bg-[#FB6F08] hover:bg-[#e05f00] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition"
          >
            <FileCheck className="w-4 h-4" />
            <span>Ver notas fiscais</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Faturamento Bruto do Mês */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-[#FB6F08]/50 transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#526175] dark:text-slate-400 tracking-wider">
              Faturamento bruto emitido
            </span>
            <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-[#101828] dark:text-slate-100 tracking-tight tabular-nums">
              {formatCurrency(faturamentoBrutoAtual)}
            </div>
            
            <div className="flex items-center gap-2 mt-2 text-xs">
              {variacaoBruto >= 0 ? (
                <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800/40">
                  <TrendingUp className="w-3 h-3" /> +{variacaoBruto.toFixed(1)}%
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-rose-700 dark:text-rose-400 font-bold bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-lg border border-rose-200 dark:border-rose-800/40">
                  <TrendingDown className="w-3 h-3" /> {variacaoBruto.toFixed(1)}%
                </span>
              )}
              <span className="text-[#526175] dark:text-slate-400 text-[11px]">vs {prevCompetencia} ({formatCurrency(faturamentoBrutoAnterior)})</span>
            </div>
          </div>
        </div>

        {/* Card 2: Faturamento Líquido */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-[#FB6F08]/50 transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#526175] dark:text-slate-400 tracking-wider">
              Faturamento líquido emitido
            </span>
            <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">
              {formatCurrency(faturamentoLiquidoAtual)}
            </div>
            
            <div className="flex items-center justify-between mt-2 text-xs text-[#526175] dark:text-slate-400">
              <span>Retenções:</span>
              <span className="font-bold text-[#101828] dark:text-slate-300 tabular-nums">
                {formatCurrency(faturamentoBrutoAtual - faturamentoLiquidoAtual)}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Meta Operacional & % Emitidas */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-[#FB6F08]/50 transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#526175] dark:text-slate-400 tracking-wider">
              Cobertura de captura
            </span>
            <div className={`p-2.5 rounded-2xl border ${
              percentualEmitidas >= metaOperacional
                ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
                : 'bg-orange-50 dark:bg-orange-950/80 text-[#FB6F08] border-orange-200 dark:border-orange-800/40'
            }`}>
              <Target className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold text-[#101828] dark:text-slate-100 tracking-tight tabular-nums">
                {percentualEmitidas.toFixed(1)}%
              </div>
              <span className="text-xs font-semibold text-[#526175] dark:text-slate-400">
                {totalEmitidasCount} de {nfsMesAtual.length} NFS-e emitidas
              </span>
            </div>

            {/* Gauge Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden relative">
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-[#101828] dark:bg-white z-10" 
                style={{ left: `${metaOperacional}%` }}
                title={`Meta: ${metaOperacional}%`}
              />
              <div 
                className={`h-full transition-all duration-500 ${
                  percentualEmitidas >= metaOperacional ? 'bg-emerald-500' : 'bg-[#FB6F08]'
                }`}
                style={{ width: `${Math.min(percentualEmitidas, 100)}%` }}
              />
            </div>

            <div className="flex justify-between items-center mt-2 text-[11px]">
              <span className="text-[#526175] dark:text-slate-400">Situação:</span>
              <span className={`font-bold ${
                percentualEmitidas >= metaOperacional ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#FB6F08]'
              }`}>
                {percentualEmitidas >= metaOperacional ? 'Meta Atingida' : `Abaixo da meta: faltam ${(metaOperacional - percentualEmitidas).toFixed(0)} pontos percentuais`}
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Valores Pendentes */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-[#FB6F08]/50 transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#526175] dark:text-slate-400 tracking-wider">
              Valores aguardando captura
            </span>
            <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 tracking-tight tabular-nums">
              {formatCurrency(valorBrutoPendente)}
            </div>
            
            <div className="flex items-center justify-between mt-2 text-xs text-[#526175] dark:text-slate-400">
              <span>{nfsPendentesMes.length} NFS-e aguardando fonte:</span>
              <button
                onClick={onNavigatePendencias}
                className="text-blue-600 dark:text-blue-400 hover:underline text-[11px] font-bold flex items-center gap-0.5"
              >
                Tratar <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monthly Evolution Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-500" />
                Evolução Mensal do Faturamento (2026)
              </h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">
                Comparativo de Faturamento Bruto e Líquido por competência
              </p>
            </div>
            <span className="text-xs text-[#526175] dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-3 py-1 rounded-xl border border-[#DDE3EA] dark:border-slate-800 font-semibold">
              Jan - Jul 2026
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartMonthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBruto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorLiquido" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE3EA" opacity={0.7} />
                <XAxis dataKey="competencia" stroke="#526175" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#526175" 
                  fontSize={11} 
                  tickLine={false}
                  tickFormatter={(val) => `R$ ${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DDE3EA', borderRadius: '12px', color: '#101828', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: any) => [formatCurrency(Number(value)), '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="Faturamento Bruto" stroke="#2563eb" fillOpacity={1} fill="url(#colorBruto)" strokeWidth={2} />
                <Area type="monotone" dataKey="Faturamento Líquido" stroke="#10b981" fillOpacity={1} fill="url(#colorLiquido)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Breakdown by Empresa Emissora */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100 mb-1 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-sky-500" />
              Faturamento por Empresa ({targetCompetencia})
            </h2>
            <p className="text-xs text-[#526175] dark:text-slate-400 mb-4">
              Distribuição por unidade emissora
            </p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartEmpresaData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="valorBruto"
                  >
                    {chartEmpresaData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.cor || COLORS_PIE[index % COLORS_PIE.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DDE3EA', borderRadius: '8px', color: '#101828', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    formatter={(val: any) => [formatCurrency(Number(val)), 'Faturamento']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 mt-2 pt-3 border-t border-[#DDE3EA] dark:border-slate-800/80 text-xs">
            {chartEmpresaData.map((item) => (
              <div key={item.nome} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.cor }} />
                  <span className="text-[#526175] dark:text-slate-300 font-semibold truncate max-w-[130px]" title={item.fullName}>
                    {item.nome}
                  </span>
                </div>
                <span className="font-bold text-[#101828] dark:text-slate-100 tabular-nums">{formatCurrency(item.valorBruto)}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Service Breakdown & Divergence Alert List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Service Type Breakdown Bar Chart */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#FB6F08]" />
              Faturamento por Tipo de Serviço
            </h2>
            <p className="text-xs text-[#526175] dark:text-slate-400">
              Mão de obra, Vigilância, CFTV, Portaria, Adm
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartServicoData} layout="vertical" margin={{ top: 5, right: 10, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE3EA" opacity={0.7} horizontal={false} />
                <XAxis type="number" stroke="#526175" fontSize={10} tickFormatter={(val) => `R$ ${(val/1000).toFixed(0)}k`} />
                <YAxis dataKey="servico" type="category" stroke="#526175" fontSize={10} tickLine={false} width={80} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DDE3EA', borderRadius: '8px', color: '#101828', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Valor Bruto']}
                />
                <Bar dataKey="valorBruto" fill="#2563eb" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts & Divergence Action Center (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
                  Alertas & Divergências Ativas ({alertasDivergencias.length})
                </h2>
                <p className="text-xs text-[#526175] dark:text-slate-400">
                  NFS-e que demandam tratamento do Faturamento ou Controladoria
                </p>
              </div>

              <button
                onClick={onNavigatePendencias}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold flex items-center gap-1 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-[#DDE3EA] dark:border-slate-800 transition"
              >
                Ver Todas <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {alertasDivergencias.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/40 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl text-[#526175] dark:text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-[#101828] dark:text-slate-300">Nenhuma divergência ativa no momento!</p>
                <p className="text-[11px] text-[#526175] mt-0.5">Todas as medições e NFS-e estão conformes.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {alertasDivergencias.slice(0, 5).map((nf) => {
                  const statusInfo = STATUS_CONFIG[nf.status];
                  const servicoInfo = SERVICO_BADGE[nf.tipoServico];
                  const isDivergente = nf.status === 'divergente';

                  return (
                    <div
                      key={nf.id}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isDivergente
                          ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/50'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-[#DDE3EA] dark:border-slate-800'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-xs font-bold text-[#101828] dark:text-slate-100 tabular-nums">
                            {nf.numeroNF || 'S/N'}
                          </span>
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${statusInfo.badgeBg} ${statusInfo.badgeText}`}>
                            {statusInfo.label}
                          </span>
                          <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${servicoInfo.bg} ${servicoInfo.text}`}>
                            {servicoInfo.label}
                          </span>
                        </div>

                        <p className="text-xs font-bold text-[#101828] dark:text-slate-200 truncate">
                          {nf.clienteNome}
                        </p>

                        {nf.divergenciaMotivo && (
                          <p className="text-[11px] text-rose-700 dark:text-rose-300/90 mt-1 italic line-clamp-1 bg-rose-100/60 dark:bg-rose-950/40 px-2 py-0.5 rounded-lg border border-rose-200 dark:border-rose-900/40">
                            Motivo: "{nf.divergenciaMotivo}"
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#DDE3EA] dark:border-slate-800">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-[#526175] dark:text-slate-400 block font-medium">Valor Bruto</span>
                          <span className="text-xs font-bold text-[#101828] dark:text-slate-100 tabular-nums">{formatCurrency(nf.valorBruto)}</span>
                        </div>

                        <button
                          onClick={() => onSelectNF(nf)}
                          className="flex items-center gap-1 text-xs font-bold bg-[#FB6F08] hover:bg-[#e05f00] text-white px-3 py-1.5 rounded-xl shadow-xs transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#DDE3EA] dark:border-slate-800/80 flex items-center justify-between text-xs text-[#526175] dark:text-slate-400">
            <span>
              Alertas prioritários para tratamento fiscal.
            </span>
            <span className="font-bold text-[#101828] dark:text-slate-300">
              Total no Radar: {alertasDivergencias.length}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
