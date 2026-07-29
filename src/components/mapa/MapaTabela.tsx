import React from 'react';
import { Eye, Info, AlertTriangle, CheckCircle2, AlertCircle, Clock, Layers, ShieldCheck } from 'lucide-react';
import { LinhaFaturavel, SituacaoLinha } from './types';
import { formatCurrency } from '../../utils/formatters';

interface MapaTabelaProps {
  linhas: LinhaFaturavel[];
  onSelectLinha: (linha: LinhaFaturavel) => void;
}

const formatCompactDate = (dateStr: string) => {
  if (!dateStr) return '';
  const datePart = dateStr.split(' ')[0];
  const parts = datePart.split('/');
  if (parts.length === 3) {
    const day = parts[0];
    const monthNum = parseInt(parts[1], 10);
    const year = parts[2];
    const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const monthStr = months[monthNum - 1] || parts[1];
    return `${day} ${monthStr} ${year}`;
  }
  return datePart;
};

export const MapaTabela: React.FC<MapaTabelaProps> = ({
  linhas,
  onSelectLinha,
}) => {
  // Cálculo dos totais do grid filtrado
  const totalRecorrente = linhas.reduce((acc, l) => acc + l.valorRecorrente, 0);
  const totalFixas = linhas.reduce((acc, l) => acc + l.movimentacaoFixa, 0);
  const totalEventuais = linhas.reduce((acc, l) => acc + l.movimentacaoEventual, 0);
  const totalExtras = linhas.reduce((acc, l) => acc + l.servicoExtra, 0);
  const totalAjustado = linhas.reduce((acc, l) => acc + l.previstoAjustado, 0);

  const getSituacaoBadge = (situacao: SituacaoLinha) => {
    switch (situacao) {
      case 'Validado pelo Faturamento':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 whitespace-nowrap shadow-2xs">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{situacao}</span>
          </span>
        );
      case 'Com pendência':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 animate-pulse whitespace-nowrap shadow-2xs">
            <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{situacao}</span>
          </span>
        );
      case 'Alterado após validação':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800 whitespace-nowrap shadow-2xs">
            <AlertCircle className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>{situacao}</span>
          </span>
        );
      case 'Fechado para emissão':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 whitespace-nowrap shadow-2xs">
            <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>{situacao}</span>
          </span>
        );
      case 'Reaberto':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 whitespace-nowrap shadow-2xs">
            <Clock className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{situacao}</span>
          </span>
        );
      case 'Aguardando análise':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800 whitespace-nowrap shadow-2xs">
            <Clock className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{situacao}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 whitespace-nowrap shadow-2xs">
            <span>{situacao}</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#FB6F08]" />
            Linhas Faturáveis da Competência
          </h2>
          <p className="text-xs text-[#526175] dark:text-slate-400 mt-0.5">
            Cada registro representa uma linha de serviço faturável do contrato na competência. Clique em <strong>Visualizar</strong> para conferir a memória de cálculo.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 bg-orange-50 dark:bg-orange-950/40 text-[#FB6F08] border border-orange-200 dark:border-orange-900/60 rounded-xl shrink-0">
          <span>Total Projetado Filtrado: {formatCurrency(totalAjustado)}</span>
        </div>
      </div>

      {linhas.length === 0 ? (
        <div className="py-12 text-center space-y-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#101828] dark:text-slate-200">Nenhuma linha encontrada para os filtros aplicados</h3>
            <p className="text-xs text-[#526175] dark:text-slate-400">Tente afrouxar os critérios de busca ou redefinir os filtros operacionais.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Tabela Responsiva: sem rolagem horizontal no desktop */}
          <div className="overflow-x-auto lg:overflow-x-visible">
            <table className="w-full text-left border-collapse table-auto lg:table-fixed">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-extrabold uppercase tracking-tight text-[#526175] dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/60">
                  <th className="py-3 px-2.5 rounded-l-xl w-[14%]">
                    <div className="flex items-center gap-1 cursor-help" title="Tomador do serviço e código do contrato oficial no GCin">
                      <span>Cliente / Contrato</span>
                      <Info className="w-3 h-3 text-slate-400 shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 w-[16%]">
                    <div className="flex items-center gap-1 cursor-help" title="Descrição da linha de serviço contratada e vigência (início e término)">
                      <span>Serviço / Vigência</span>
                      <Info className="w-3 h-3 text-slate-400 shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 w-[11%]">
                    <div className="flex items-center gap-1 cursor-help" title="Filial Condonal e município tributário emissor da nota">
                      <span>Empresa Emissora</span>
                      <Info className="w-3 h-3 text-slate-400 shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 text-right w-[14%]">
                    <div className="flex items-center justify-end gap-1 cursor-help" title="Composição consolidada: Base recorrente, movimentações fixas, eventuais e serviços extras">
                      <span>Composição</span>
                      <Info className="w-3 h-3 text-slate-400 shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 text-right w-[13%] min-w-[130px]">
                    <div className="flex items-center justify-end gap-1 cursor-help" title="Soma final projetada para emissão da nota fiscal">
                      <span className="text-[#101828] dark:text-slate-100 font-black">Prev. Ajustado</span>
                      <Info className="w-3 h-3 text-[#FB6F08] shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 text-center w-[16%] min-w-[165px]">
                    <div className="flex items-center justify-center gap-1 cursor-help" title="Estágio no ciclo operacional de validação do Faturamento">
                      <span>Situação</span>
                      <Info className="w-3 h-3 text-slate-400 shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 w-[10%] min-w-[100px]">
                    <div className="flex items-center gap-1 cursor-help" title="Origem de dados, data da última alteração e indicador pós-validação">
                      <span>Auditoria</span>
                      <Info className="w-3 h-3 text-slate-400 shrink-0" />
                    </div>
                  </th>
                  <th className="py-3 px-2.5 text-center rounded-r-xl w-[6%] min-w-[95px]">
                    <span>Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-[11px] sm:text-xs">
                {linhas.map((linha) => {
                  return (
                    <tr 
                      key={linha.id}
                      className="hover:bg-slate-50/90 dark:hover:bg-slate-900/50 transition-colors group"
                    >
                      {/* Cliente / Contrato */}
                      <td className="py-3.5 px-2.5 align-top">
                        <div className="space-y-1">
                          <strong className="text-xs font-bold text-[#101828] dark:text-slate-100 block truncate" title={linha.cliente}>
                            {linha.cliente}
                          </strong>
                          <div className="flex items-center gap-1 text-[10.5px] text-[#526175] dark:text-slate-400 font-mono truncate" title={`Contrato: ${linha.contrato} | GCin: ${linha.codigoGCin}`}>
                            <span className="font-bold text-blue-600 dark:text-blue-400 shrink-0">{linha.contrato}</span>
                            <span className="text-slate-300 dark:text-slate-600 shrink-0">•</span>
                            <span className="truncate">{linha.codigoGCin}</span>
                          </div>
                        </div>
                      </td>

                      {/* Serviço / Vigência */}
                      <td className="py-3.5 px-2.5 align-top">
                        <div className="space-y-1">
                          <span className="text-xs text-[#101828] dark:text-slate-200 font-medium block line-clamp-2 leading-snug" title={linha.servico}>
                            {linha.servico}
                          </span>
                          <div className="flex items-center gap-1 text-[10px] text-[#526175] dark:text-slate-400 font-mono whitespace-nowrap" title={`Vigência contratual: ${linha.vigenciaInicio} a ${linha.vigenciaFim}`}>
                            <span>Vig: {linha.vigenciaInicio} a {linha.vigenciaFim}</span>
                            {linha.vigenciaProximaFim && (
                              <span 
                                className="p-0.5 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded shrink-0 cursor-help inline-flex items-center" 
                                title="Atenção: Vigência próxima do fim!"
                              >
                                <AlertTriangle className="w-3 h-3 inline animate-bounce" />
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Empresa Emissora */}
                      <td className="py-3.5 px-2.5 align-top">
                        <div className="space-y-1">
                          <strong className="text-xs text-[#101828] dark:text-slate-200 block font-bold truncate" title={linha.empresaEmissora}>
                            {linha.empresaEmissora}
                          </strong>
                          <span className="text-[10.5px] text-[#526175] dark:text-slate-400 block truncate" title={linha.municipioEmissor}>
                            {linha.municipioEmissor.split(' - ')[0]}
                          </span>
                        </div>
                      </td>

                      {/* Composição Compacta (Substitui Recorrente, Fixas, Eventuais e Extras) */}
                      <td className="py-3.5 px-2.5 align-top text-right font-mono text-[10.5px] leading-tight tabular-nums">
                        <div className="space-y-1">
                          {/* Base */}
                          <div className="flex justify-end items-center gap-1.5" title={`Valor base contratual: ${formatCurrency(linha.valorRecorrente)}`}>
                            <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 shrink-0">Base:</span>
                            <span className={linha.valorRecorrente === 0 ? "text-slate-400 dark:text-slate-500 font-normal" : "text-slate-700 dark:text-slate-200 font-semibold"}>
                              {formatCurrency(linha.valorRecorrente)}
                            </span>
                          </div>
                          {/* Fixas */}
                          <div className="flex justify-end items-center gap-1.5" title={`Movimentações fixas: ${formatCurrency(linha.movimentacaoFixa)}`}>
                            <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 shrink-0">Fixas:</span>
                            <span className={linha.movimentacaoFixa === 0 ? "text-slate-400 dark:text-slate-500 font-normal" : linha.movimentacaoFixa > 0 ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-rose-600 dark:text-rose-400 font-semibold"}>
                              {linha.movimentacaoFixa > 0 ? '+' : ''}{formatCurrency(linha.movimentacaoFixa)}
                            </span>
                          </div>
                          {/* Eventuais */}
                          <div className="flex justify-end items-center gap-1.5" title={`Movimentações eventuais: ${formatCurrency(linha.movimentacaoEventual)}`}>
                            <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 shrink-0">Eventuais:</span>
                            <span className={linha.movimentacaoEventual === 0 ? "text-slate-400 dark:text-slate-500 font-normal" : linha.movimentacaoEventual > 0 ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-rose-600 dark:text-rose-400 font-semibold"}>
                              {linha.movimentacaoEventual > 0 ? '+' : ''}{formatCurrency(linha.movimentacaoEventual)}
                            </span>
                          </div>
                          {/* Extras */}
                          <div className="flex justify-end items-center gap-1.5" title={`Serviços extras: ${formatCurrency(linha.servicoExtra)}`}>
                            <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400 shrink-0">Extras:</span>
                            <span className={linha.servicoExtra === 0 ? "text-slate-400 dark:text-slate-500 font-normal" : linha.servicoExtra > 0 ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-rose-600 dark:text-rose-400 font-semibold"}>
                              {linha.servicoExtra > 0 ? '+' : ''}{formatCurrency(linha.servicoExtra)}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Previsto Ajustado */}
                      <td className="py-3.5 px-2.5 align-top text-right font-mono tabular-nums whitespace-nowrap min-w-[130px]">
                        <div className="inline-block bg-slate-50 dark:bg-slate-900/80 py-1.5 px-2.5 rounded-xl border border-slate-200 dark:border-slate-800 group-hover:border-[#FB6F08]/40 transition-colors shadow-2xs w-full text-right whitespace-nowrap" title={`Faturamento previsto ajustado: ${formatCurrency(linha.previstoAjustado)}`}>
                          <span className="text-[9px] font-sans text-slate-400 block sm:hidden uppercase font-bold">Previsto</span>
                          <strong className="text-xs sm:text-sm font-black text-[#101828] dark:text-white block tabular-nums whitespace-nowrap font-mono">
                            {formatCurrency(linha.previstoAjustado)}
                          </strong>
                        </div>
                      </td>

                      {/* Situação */}
                      <td className="py-3.5 px-2.5 align-top text-center min-w-[165px]">
                        <div className="flex justify-center">
                          {getSituacaoBadge(linha.situacao)}
                        </div>
                      </td>

                      {/* Auditoria Compacta */}
                      <td className="py-3.5 px-2.5 align-top text-[11px] text-[#526175] dark:text-slate-400 min-w-[100px]">
                        <div className="space-y-1.5 font-mono">
                          <div className="flex flex-wrap items-center gap-1 font-bold text-[#101828] dark:text-slate-200">
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] border border-blue-200 dark:border-blue-800 whitespace-nowrap" title="Origem principal dos dados">
                              {linha.auditoria.origemPrincipal}
                            </span>
                            {linha.alteradoAposValidacao && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-sans text-[9px] font-extrabold border border-purple-300 dark:border-purple-800 whitespace-nowrap shrink-0 shadow-2xs" title="Registro alterado após validação anterior">
                                Pós-validação
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300 text-[10.5px] font-medium whitespace-nowrap" title={`Última alteração: ${linha.auditoria.ultimaAlteracao}`}>
                            <Clock className="w-3 h-3 shrink-0 text-slate-400" />
                            <span>{formatCompactDate(linha.auditoria.ultimaAlteracao)}</span>
                          </div>
                        </div>
                      </td>

                      {/* Ações */}
                      <td className="py-3.5 px-2.5 align-middle text-center min-w-[95px]">
                        <button
                          onClick={() => onSelectLinha(linha)}
                          className="px-3 py-1.5 rounded-xl bg-[#101828] text-white dark:bg-slate-800 hover:bg-[#FB6F08] dark:hover:bg-[#FB6F08] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition shadow-2xs cursor-pointer group-hover:scale-105 whitespace-nowrap"
                          title="Visualizar composição detalhada, memória de cálculo e auditoria"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>Visualizar</span>
                         </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Rodapé de Totais do Grid */}
              <tfoot>
                <tr className="border-t-2 border-slate-300 dark:border-slate-700 font-extrabold text-xs bg-slate-100 dark:bg-slate-900/80 text-[#101828] dark:text-slate-100">
                  <td colSpan={3} className="py-3.5 px-3 rounded-bl-xl align-middle">
                    <span className="text-xs uppercase tracking-wider text-[#526175] dark:text-slate-400">
                      Totais Consolidados ({linhas.length} linhas filtradas):
                    </span>
                  </td>
                  <td className="py-3 px-2.5 text-right font-mono text-[11px] leading-tight tabular-nums font-normal align-middle">
                    <div className="space-y-1">
                      <div className="flex justify-end items-center gap-1.5">
                        <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Base:</span>
                        <span className="text-slate-700 dark:text-slate-200 font-bold">{formatCurrency(totalRecorrente)}</span>
                      </div>
                      <div className="flex justify-end items-center gap-1.5">
                        <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Fixas:</span>
                        <span className={totalFixas === 0 ? "text-slate-400" : totalFixas > 0 ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400 font-bold"}>
                          {totalFixas > 0 ? '+' : ''}{formatCurrency(totalFixas)}
                        </span>
                      </div>
                      <div className="flex justify-end items-center gap-1.5">
                        <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Eventuais:</span>
                        <span className={totalEventuais === 0 ? "text-slate-400" : totalEventuais > 0 ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400 font-bold"}>
                          {totalEventuais > 0 ? '+' : ''}{formatCurrency(totalEventuais)}
                        </span>
                      </div>
                      <div className="flex justify-end items-center gap-1.5">
                        <span className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Extras:</span>
                        <span className={totalExtras === 0 ? "text-slate-400" : "text-emerald-600 dark:text-emerald-400 font-bold"}>
                          +{formatCurrency(totalExtras)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2.5 text-right font-mono tabular-nums whitespace-nowrap min-w-[130px] align-middle">
                    <strong className="text-sm sm:text-base font-black text-[#FB6F08] block py-1 tabular-nums whitespace-nowrap font-mono">
                      {formatCurrency(totalAjustado)}
                    </strong>
                  </td>
                  <td colSpan={3} className="py-3 px-3 rounded-br-xl text-right text-[10px] text-slate-500 font-normal align-middle">
                    Fórmula ativa: Recorrente + Fixas ± Eventuais + Extras
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

