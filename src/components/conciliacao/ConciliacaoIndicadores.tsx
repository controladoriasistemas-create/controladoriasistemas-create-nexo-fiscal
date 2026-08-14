import React from 'react';
import { 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  FileText, 
  TrendingUp, 
  HelpCircle,
  Target,
  Percent,
  Layers
} from 'lucide-react';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface ConciliacaoIndicadoresProps {
  valorPrevistoOriginal: number;
  movimentacoesCompetencia: number;
  valorPrevistoAjustado: number;
  valorBrutoEmitido: number;
  valorLiquidoEmitido: number;
  valorPendenteSemEmissao: number;
  diferencaFinanceira: number;
  valorEmDivergencia: number;
  qtdNfPrevistas: number;
  qtdNfEmitidas: number;
  progressoOperacional: number;
  coberturaFinanceira: number;
  metaOperacional?: number;
}

export const ConciliacaoIndicadores: React.FC<ConciliacaoIndicadoresProps> = ({
  valorPrevistoOriginal,
  movimentacoesCompetencia,
  valorPrevistoAjustado,
  valorBrutoEmitido,
  valorLiquidoEmitido,
  valorPendenteSemEmissao,
  diferencaFinanceira,
  valorEmDivergencia,
  qtdNfPrevistas,
  qtdNfEmitidas,
  progressoOperacional,
  coberturaFinanceira,
  metaOperacional = 85,
}) => {
  // Quantas NFS-e faltam para atingir pelo menos metaOperacional (85%)
  // 10 / 13 = 76.9%
  // 11 / 13 = 84.6% (<85%)
  // 12 / 13 = 92.3% (>=85%)
  // Portanto, faltam Math.max(0, Math.ceil((metaOperacional/100)*qtdNfPrevistas) - qtdNfEmitidas) = 2 NFS-e
  const qtdNecessariaMeta = Math.ceil((metaOperacional / 100) * qtdNfPrevistas);
  const faltamParaMeta = Math.max(0, qtdNecessariaMeta - qtdNfEmitidas);
  const atingiuMeta = progressoOperacional >= metaOperacional;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-bold text-[#101828] dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-[#FB6F08]" />
          Indicadores da competência
        </h2>
      </div>

      {/* Top Banner: Percentuais Separados (Progresso Operacional x Cobertura Financeira) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* 1. Progresso Operacional (Meta de 85%) */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
              <Target className="w-4 h-4 text-[#FB6F08]" />
              Progresso Operacional (Meta: {metaOperacional}%)
            </span>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
              atingiuMeta 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300' 
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
            }`}>
              {atingiuMeta ? 'Meta Atingida' : 'Abaixo da Meta'}
            </span>
          </div>

          <div className="flex items-baseline justify-between my-1">
            <strong className="text-2xl font-extrabold text-[#101828] dark:text-slate-100 tabular-nums">
              {formatPercent(progressoOperacional)}
            </strong>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {qtdNfEmitidas} de {qtdNfPrevistas} NFS-e emitidas
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden my-1">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${atingiuMeta ? 'bg-emerald-500' : 'bg-[#FB6F08]'}`}
              style={{ width: `${Math.min(100, progressoOperacional)}%` }}
            />
          </div>

          <p className="text-[11px] text-[#526175] dark:text-slate-400 mt-1">
            {atingiuMeta 
              ? 'Volume de emissões físicas dentro do parâmetro estabelecido.' 
              : `Faltam ${faltamParaMeta} NFS-e para atingir pelo menos ${metaOperacional}% de emissões.`}
          </p>
        </div>

        {/* 2. Cobertura Financeira */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-4 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
              <Percent className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Cobertura Financeira
            </span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300">
              Valor Faturado
            </span>
          </div>

          <div className="flex items-baseline justify-between my-1">
            <strong className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
              {formatPercent(coberturaFinanceira)}
            </strong>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {formatCurrency(valorBrutoEmitido)} / {formatCurrency(valorPrevistoAjustado)}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden my-1">
            <div 
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, coberturaFinanceira)}%` }}
            />
          </div>

          <p className="text-[11px] text-[#526175] dark:text-slate-400 mt-1">
            Proporção financeira do valor bruto emitido sobre o previsto ajustado do contrato.
          </p>
        </div>
      </div>

      {/* Grid of Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* 1. Previsto Original & Movimentações */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold">Valor Previsto Original</span>
            <DollarSign className="w-4 h-4 text-slate-500" />
          </div>
          <strong className="text-base font-bold text-[#101828] dark:text-slate-100 tabular-nums">
            {formatCurrency(valorPrevistoOriginal)}
          </strong>
          <div className="text-[10px] text-[#526175] dark:text-slate-400 mt-1 flex items-center justify-between pt-1 border-t border-[#DDE3EA] dark:border-slate-800">
            <span>Movimentações:</span>
            <strong className={movimentacoesCompetencia >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
              {movimentacoesCompetencia >= 0 ? `+${formatCurrency(movimentacoesCompetencia)}` : formatCurrency(movimentacoesCompetencia)}
            </strong>
          </div>
        </div>

        {/* 2. Valor Previsto Ajustado */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold">Valor Previsto Ajustado</span>
            <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <strong className="text-base font-bold text-blue-600 dark:text-blue-400 tabular-nums">
            {formatCurrency(valorPrevistoAjustado)}
          </strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Base contratual pós-ajustes</span>
        </div>

        {/* 3. Valor Bruto Emitido */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold">Valor Bruto Emitido</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <strong className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(valorBrutoEmitido)}
          </strong>
          <div className="text-[10px] text-[#526175] dark:text-slate-400 mt-1 flex items-center justify-between pt-1 border-t border-[#DDE3EA] dark:border-slate-800">
            <span>Líquido emitido:</span>
            <strong className="text-sky-600 dark:text-sky-400">{formatCurrency(valorLiquidoEmitido)}</strong>
          </div>
        </div>

        {/* 4. Valor Pendente sem Emissão */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold">Aguardando NF da fonte</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <strong className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {formatCurrency(valorPendenteSemEmissao)}
          </strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Linhas previstas sem NFS-e ativa</span>
        </div>

        {/* 5. Diferença Financeira */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold">Diferença Financeira</span>
            <DollarSign className="w-4 h-4 text-slate-500" />
          </div>
          <strong className={`text-base font-bold tabular-nums ${
            diferencaFinanceira === 0 
              ? 'text-emerald-600 dark:text-emerald-400' 
              : diferencaFinanceira < 0 
              ? 'text-amber-600 dark:text-amber-400' 
              : 'text-rose-600 dark:text-rose-400'
          }`}>
            {diferencaFinanceira > 0 ? `+${formatCurrency(diferencaFinanceira)}` : formatCurrency(diferencaFinanceira)}
          </strong>
          <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1">Bruto Emitido &minus; Previsto Ajustado</span>
        </div>

        {/* 6. Valor em Divergência (com Tooltip explicativo) */}
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between col-span-1 sm:col-span-2 lg:col-span-3">
          <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">Valor em Divergência</span>
              <div className="group relative cursor-pointer">
                <HelpCircle className="w-3.5 h-3.5 text-rose-500" />
                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-72 p-2.5 bg-slate-900 text-slate-100 text-[11px] rounded-xl shadow-xl z-50 border border-slate-700 leading-tight">
                  Este valor representa o montante financeiro total associado a divergências ativas. Ele pode se sobrepor a valores emitidos ou pendentes e não deve ser somado diretamente aos demais indicadores para evitar dupla contagem.
                </div>
              </div>
            </div>
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <strong className="text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {formatCurrency(valorEmDivergencia)}
            </strong>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              * Montante em análise ou divergência fiscal (não somar ao total)
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
