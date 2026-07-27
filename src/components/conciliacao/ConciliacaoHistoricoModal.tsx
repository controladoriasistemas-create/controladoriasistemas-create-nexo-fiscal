import React from 'react';
import { X, Clock, User, Shield, CheckCircle2, History } from 'lucide-react';
import { ItemConciliacao } from '../../types';

interface ConciliacaoHistoricoModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ItemConciliacao | null;
}

export const ConciliacaoHistoricoModal: React.FC<ConciliacaoHistoricoModalProps> = ({
  isOpen,
  onClose,
  item,
}) => {
  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl max-w-xl w-full flex flex-col shadow-2xl transition-colors my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80 rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-xl">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#101828] dark:text-slate-100">
                Histórico de Auditoria de Conciliação
              </h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">
                {item.clienteNome} &bull; Contrato {item.codigoContrato}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeline Body */}
        <div className="p-6 overflow-y-auto max-h-[60vh] space-y-4 text-xs">
          {item.historico.length === 0 ? (
            <p className="p-4 text-center text-[#526175]">Nenhum registro histórico de alterações.</p>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {item.historico.map((h) => (
                <div key={h.id} className="relative group">
                  {/* Dot */}
                  <span className="absolute -left-6 top-0.5 w-3 h-3 rounded-full bg-[#FB6F08] border-2 border-white dark:border-slate-900 shadow-xs" />

                  <div className="p-3 bg-slate-50 dark:bg-slate-900/80 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-xs font-bold text-[#101828] dark:text-slate-100">
                        {h.acao}
                      </strong>
                      <span className="text-[10px] text-[#526175] dark:text-slate-400 font-mono">
                        {h.dataHora}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-[#526175] dark:text-slate-400">
                      <span className="font-bold uppercase text-slate-700 dark:text-slate-300">
                        {h.usuarioNome}
                      </span>
                      &bull;
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-semibold">
                        {h.perfil}
                      </span>
                    </div>

                    <p className="text-xs text-[#526175] dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-800">
                      {h.detalhes}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 rounded-b-3xl flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-xl border border-[#DDE3EA] dark:border-slate-700 transition"
          >
            Fechar Histórico
          </button>
        </div>

      </div>
    </div>
  );
};
