import React from 'react';
import { X, FileSpreadsheet, Layers, AlertTriangle, CheckCircle2, DollarSign, ArrowRight, Eye, Briefcase, TrendingUp } from 'lucide-react';
import { LinhaFaturavel } from './types';
import { formatCurrency } from '../../utils/formatters';

interface ModalExcelFeedbackProps {
  onClose: () => void;
}

export const ModalExcelFeedback: React.FC<ModalExcelFeedbackProps> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
        <FileSpreadsheet className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-[#101828] dark:text-white">Exportação para Excel (Visualização)</h3>
        <p className="text-xs text-[#526175] dark:text-slate-400 leading-relaxed">
          O relatório incluirá resumo, linhas faturáveis, movimentações, serviços extras, pendências e dicionário de dados.
        </p>
      </div>
      <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 italic">
        Nota: Nesta etapa de modelagem operacional e auditoria, a exportação real do arquivo permanece simulada e visual.
      </div>
      <button
        onClick={onClose}
        className="w-full py-2.5 text-xs font-bold text-white bg-[#101828] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition cursor-pointer"
      >
        Entendi, fechar aviso
      </button>
    </div>
  </div>
);

interface ModalComposicaoProps {
  linhas: LinhaFaturavel[];
  competencia: string;
  onClose: () => void;
}

export const ModalComposicao: React.FC<ModalComposicaoProps> = ({ linhas, competencia, onClose }) => {
  const totalRecorrente = linhas.reduce((acc, l) => acc + l.valorRecorrente, 0);
  const totalFixas = linhas.reduce((acc, l) => acc + l.movimentacaoFixa, 0);
  const totalEventuais = linhas.reduce((acc, l) => acc + l.movimentacaoEventual, 0);
  const totalExtras = linhas.reduce((acc, l) => acc + l.servicoExtra, 0);
  const totalAjustado = linhas.reduce((acc, l) => acc + l.previstoAjustado, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl p-6 space-y-5 my-8">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101828] dark:text-white">Composição Consolidada da Competência</h3>
              <p className="text-xs text-[#526175] dark:text-slate-400">Resumo financeiro e operacional da apuração em {competencia}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 font-mono text-xs sm:text-sm">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="font-sans font-medium text-slate-600 dark:text-slate-300">Base Contratual Recorrente ({linhas.length} linhas):</span>
            <strong className="text-[#101828] dark:text-white">{formatCurrency(totalRecorrente)}</strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="font-sans font-medium text-slate-600 dark:text-slate-300">Movimentações Fixas (Aditivos / Reajustes):</span>
            <strong className={totalFixas >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
              {totalFixas > 0 ? '+' : ''}{formatCurrency(totalFixas)}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="font-sans font-medium text-slate-600 dark:text-slate-300">Movimentações Eventuais (Medição / Glosas):</span>
            <strong className={totalEventuais >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
              {totalEventuais > 0 ? '+' : ''}{formatCurrency(totalEventuais)}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="font-sans font-medium text-slate-600 dark:text-slate-300">Serviços Extras Validados (Avulsos / OS):</span>
            <strong className="text-orange-600 dark:text-orange-400 font-bold">
              +{formatCurrency(totalExtras)}
            </strong>
          </div>
          <div className="p-4 rounded-2xl bg-[#101828] text-white dark:bg-slate-950 border border-slate-800 shadow-md flex justify-between items-center mt-4">
            <span className="font-sans font-bold uppercase text-xs text-[#FB6F08]">Total Previsto Ajustado:</span>
            <strong className="text-xl font-extrabold text-emerald-400">{formatCurrency(totalAjustado)}</strong>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button onClick={onClose} className="px-6 py-2 bg-[#101828] dark:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer">
            Fechar Resumo
          </button>
        </div>
      </div>
    </div>
  );
};

interface ModalPendenciasProps {
  linhas: LinhaFaturavel[];
  onSelectLinha: (linha: LinhaFaturavel) => void;
  onClose: () => void;
}

export const ModalPendencias: React.FC<ModalPendenciasProps> = ({ linhas, onSelectLinha, onClose }) => {
  const linhasComPendencia = linhas.filter(l => l.comPendencia || l.situacao === 'Com pendência' || l.alteradoAposValidacao || l.vigenciaProximaFim);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl p-6 space-y-5 my-8 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101828] dark:text-white">Central de Pendências e Alertas do Mapa</h3>
              <p className="text-xs text-[#526175] dark:text-slate-400">Registros requerendo conferência ou saneamento de cadastro</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
          {linhasComPendencia.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-xs text-slate-500">
              Nenhuma pendência operacional ou alerta de vigência foi encontrada no mapa!
            </div>
          ) : (
            linhasComPendencia.map(l => (
              <div key={l.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#101828] dark:text-slate-100">{l.cliente}</span>
                    <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">{l.contrato}</span>
                    {l.comPendencia && (
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Pendência de Cadastro</span>
                    )}
                    {l.alteradoAposValidacao && (
                      <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">Alterado Após Validação</span>
                    )}
                    {l.vigenciaProximaFim && (
                      <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">Vigência Próxima Fim</span>
                    )}
                  </div>
                  <p className="text-xs text-[#526175] dark:text-slate-300 line-clamp-1">{l.servico}</p>
                  <p className="text-[11px] text-slate-500 italic">
                    {l.detalhes.observacoesEPendencias[0] || 'Requer atenção operacional antes de fechar o lote.'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onSelectLinha(l);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#101828] dark:bg-slate-800 text-white hover:bg-[#FB6F08] dark:hover:bg-[#FB6F08] font-bold text-xs flex items-center gap-1 shrink-0 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Visualizar</span>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 pt-3 shrink-0">
          <button onClick={onClose} className="px-6 py-2 bg-[#101828] dark:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer">
            Fechar Central
          </button>
        </div>
      </div>
    </div>
  );
};
