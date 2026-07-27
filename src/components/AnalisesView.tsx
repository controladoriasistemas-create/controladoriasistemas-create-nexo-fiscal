import React from 'react';
import { NotaFiscal, EmpresaEmissora } from '../types';
import { formatCurrency } from '../utils/formatters';
import { BarChart3, PieChart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';

interface AnalisesViewProps {
  notasFiscais: NotaFiscal[];
  empresas: EmpresaEmissora[];
  competencia: string;
}

export const AnalisesView: React.FC<AnalisesViewProps> = ({
  notasFiscais,
  empresas,
  competencia,
}) => {
  const { isDark } = useTheme();
  const targetComp = competencia === 'todas' ? '07/2026' : competencia;
  const nfsRef = notasFiscais.filter((n) => n.competencia === targetComp && n.status !== 'cancelado');

  // Total Tax Retentions Breakdown
  const totalISSVix = nfsRef
    .filter((n) => n.municipioEmissor === 'Vitória')
    .reduce((a, c) => a + c.retencoes.issValor, 0);

  const totalISSVV = nfsRef
    .filter((n) => n.municipioEmissor === 'Vila Velha')
    .reduce((a, c) => a + c.retencoes.issValor, 0);

  const totalINSS = nfsRef.reduce((a, c) => a + c.retencoes.inssValor, 0);
  const totalIRRF = nfsRef.reduce((a, c) => a + c.retencoes.irrfValor, 0);
  const totalPisCofinsCsll = nfsRef.reduce((a, c) => a + c.retencoes.pisCofinsCsllValor, 0);
  const totalRetencoesGeral = totalISSVix + totalISSVV + totalINSS + totalIRRF + totalPisCofinsCsll;

  // Chart Data for Tax Breakdown
  const taxData = [
    { name: 'ISS Vitória', valor: totalISSVix, fill: '#1e40af' },
    { name: 'ISS Vila Velha', valor: totalISSVV, fill: '#0284c7' },
    { name: 'INSS Retido', valor: totalINSS, fill: '#7c3aed' },
    { name: 'IRRF Retido', valor: totalIRRF, fill: '#d97706' },
    { name: 'PIS/COFINS/CSLL', valor: totalPisCofinsCsll, fill: '#059669' },
  ];

  // Distribution by Municipality
  const vixBruto = nfsRef
    .filter((n) => n.municipioEmissor === 'Vitória')
    .reduce((a, c) => a + c.valorBruto, 0);

  const vvBruto = nfsRef
    .filter((n) => n.municipioEmissor === 'Vila Velha')
    .reduce((a, c) => a + c.valorBruto, 0);

  const muniData = [
    { name: 'Vitória', valor: vixBruto, color: '#1e40af' },
    { name: 'Vila Velha', valor: vvBruto, color: '#0284c7' },
  ];

  const totalBrutoRef = nfsRef.reduce((a, c) => a + c.valorBruto, 0);
  const ticketMedio = nfsRef.length > 0 ? totalBrutoRef / nfsRef.length : 0;

  const tooltipStyle = {
    backgroundColor: isDark ? '#0c1322' : '#FFFFFF',
    borderColor: isDark ? '#1e293b' : '#DDE3EA',
    borderRadius: '12px',
    color: isDark ? '#f8fafc' : '#101828',
    fontSize: '11px',
    boxShadow: isDark ? '0 10px 15px -3px rgba(0, 0, 0, 0.5)' : '0 4px 12px rgba(0, 0, 0, 0.05)',
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-lg bg-[#FB6F08]/15 text-[#FB6F08] border border-[#FB6F08]/30">
              Competência Ref: {targetComp}
            </span>
          </div>
          <h1 className="text-xl font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-500" />
            Análises Fiscais, Tributárias e Desempenho
          </h1>
          <p className="text-xs text-[#526175] dark:text-slate-400 mt-1">
            Apuração analítica de tributos municipais e federais retidos na fonte.
          </p>
        </div>
      </div>

      {/* Tax Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
        
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs">
          <span className="text-[#526175] dark:text-slate-400 font-bold block mb-1">ISS Vitória (5%)</span>
          <strong className="text-base font-bold text-blue-600 dark:text-blue-400 tabular-nums">{formatCurrency(totalISSVix)}</strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 block mt-0.5">Retenção municipal VIX</span>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs">
          <span className="text-[#526175] dark:text-slate-400 font-bold block mb-1">ISS Vila Velha (2-5%)</span>
          <strong className="text-base font-bold text-sky-600 dark:text-sky-400 tabular-nums">{formatCurrency(totalISSVV)}</strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 block mt-0.5">Retenção municipal VV</span>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs">
          <span className="text-[#526175] dark:text-slate-400 font-bold block mb-1">INSS Retido (11%)</span>
          <strong className="text-base font-bold text-purple-600 dark:text-purple-400 tabular-nums">{formatCurrency(totalINSS)}</strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 block mt-0.5">Cessão mão de obra</span>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs">
          <span className="text-[#526175] dark:text-slate-400 font-bold block mb-1">IRRF Retido (1.5%)</span>
          <strong className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">{formatCurrency(totalIRRF)}</strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 block mt-0.5">Retenção federal IR</span>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs">
          <span className="text-[#526175] dark:text-slate-400 font-bold block mb-1">PIS / COFINS / CSLL</span>
          <strong className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(totalPisCofinsCsll)}</strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 block mt-0.5">Retenção PCC (4.65%)</span>
        </div>

      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Tax Comparison Bar Chart */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs">
          <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100 tracking-wide mb-1 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-500" />
            Apuração de Retenções Tributárias ({targetComp})
          </h2>
          <p className="text-xs text-[#526175] dark:text-slate-400 mb-4">
            Total acumulado de retenções na fonte: <strong className="text-[#101828] dark:text-slate-100 tabular-nums">{formatCurrency(totalRetencoesGeral)}</strong>
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taxData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#DDE3EA"} opacity={0.6} />
                <XAxis dataKey="name" stroke={isDark ? "#94a3b8" : "#526175"} fontSize={10} tickLine={false} />
                <YAxis stroke={isDark ? "#94a3b8" : "#526175"} fontSize={10} tickFormatter={(v) => `R$ ${(v/1000).toFixed(0)}k`} />
                <Tooltip 
                  contentStyle={tooltipStyle}
                  formatter={(v: any) => [formatCurrency(Number(v)), 'Valor Retido']}
                />
                <Bar dataKey="valor" radius={[6, 6, 0, 0]}>
                  {taxData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Municipality Breakdown Pie Chart */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#101828] dark:text-slate-100 tracking-wide mb-1 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-sky-600 dark:text-sky-500" />
              Faturamento por Município Emissor
            </h2>
            <p className="text-xs text-[#526175] dark:text-slate-400 mb-4">
              Distribuição territorial entre as praças de Vitória e Vila Velha
            </p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={muniData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="valor"
                  >
                    {muniData.map((entry, index) => (
                      <Cell key={`muni-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={tooltipStyle}
                    formatter={(v: any) => [formatCurrency(Number(v)), 'Faturamento Bruto']}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-[#DDE3EA] dark:border-slate-800 flex justify-around text-xs">
            <div className="text-center">
              <span className="text-[#526175] dark:text-slate-400 block font-medium">Vitória</span>
              <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">{formatCurrency(vixBruto)}</span>
            </div>
            <div className="text-center">
              <span className="text-[#526175] dark:text-slate-400 block font-medium">Vila Velha</span>
              <span className="font-bold text-sky-600 dark:text-sky-400 tabular-nums">{formatCurrency(vvBruto)}</span>
            </div>
            <div className="text-center">
              <span className="text-[#526175] dark:text-slate-400 block font-medium">Ticket Médio por NF</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(ticketMedio)}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
