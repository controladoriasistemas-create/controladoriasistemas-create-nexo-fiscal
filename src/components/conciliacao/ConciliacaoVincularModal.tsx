import React, { useState } from 'react';
import { X, Link2, Unlink, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ItemConciliacao, NotaFiscal } from '../../types';
import { formatCurrency, formatCNPJ, formatDate } from '../../utils/formatters';

interface ConciliacaoVincularModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ItemConciliacao | null;
  todasNotasFiscais: NotaFiscal[];
  todosItensConciliacao: ItemConciliacao[];
  onSaveVincular: (itemId: string, selectedNfIds: string[], justificativa?: string) => void;
}

export const ConciliacaoVincularModal: React.FC<ConciliacaoVincularModalProps> = ({
  isOpen,
  onClose,
  item,
  todasNotasFiscais,
  todosItensConciliacao,
  onSaveVincular,
}) => {
  if (!isOpen || !item) return null;

  // Currently linked NF IDs
  const [selectedNfIds, setSelectedNfIds] = useState<string[]>(item.nfsEIds || []);
  const [justificativa, setJustificativa] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isInitiallyVinculado = item.nfsEIds && item.nfsEIds.length > 0;
  const isUnlinkingAny = isInitiallyVinculado && item.nfsEIds.some((id) => !selectedNfIds.includes(id));

  // Filter available NFs for this client or competence
  const nfsCandidatas = todasNotasFiscais.filter(
    (n) => n.competencia === item.competencia && n.status !== 'cancelado'
  );

  const toggleSelectNf = (nfId: string) => {
    setErrorMsg(null);
    setSelectedNfIds((prev) => {
      if (prev.includes(nfId)) {
        return prev.filter((id) => id !== nfId);
      } else {
        return [...prev, nfId];
      }
    });
  };

  const handleDesvincularTodas = () => {
    setSelectedNfIds([]);
    setErrorMsg(null);
  };

  // Sum gross values of selected NFs
  const nfsSelecionadasList = todasNotasFiscais.filter((n) => selectedNfIds.includes(n.id));
  const novoValorBrutoEmitido = nfsSelecionadasList.reduce((acc, curr) => acc + curr.valorBruto, 0);
  const novaDiferenca = novoValorBrutoEmitido - item.valorPrevistoAjustado;

  const handleSave = () => {
    // If desvincular occurred or if unlinking, require justification
    if (isUnlinkingAny || (isInitiallyVinculado && selectedNfIds.length === 0)) {
      if (!justificativa.trim()) {
        setErrorMsg('É obrigatório informar a justificativa para desvincular a NFS-e e preservar o histórico.');
        return;
      }
    }

    onSaveVincular(item.id, selectedNfIds, justificativa);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl max-w-3xl w-full flex flex-col shadow-2xl transition-colors my-auto overflow-hidden">
        
        {/* Header (Fixed Top) */}
        <div className="p-5 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80 rounded-t-3xl shrink-0">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isInitiallyVinculado ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300'}`}>
              {isInitiallyVinculado ? <Unlink className="w-5 h-5" /> : <Link2 className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#101828] dark:text-slate-100">
                {isInitiallyVinculado ? 'Desvincular NFS-e do Registro' : 'Vincular NFS-e ao Registro'}
              </h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">
                {item.clienteNome} &bull; Previsto Ajustado: <strong>{formatCurrency(item.valorPrevistoAjustado)}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body (Scrollable) */}
        <div className="p-6 space-y-5 text-xs overflow-y-auto max-h-[70vh] flex-1">
          
          {/* Summary Box */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Previsto Ajustado:</span>
              <strong className="text-xs font-bold text-[#101828] dark:text-slate-100 tabular-nums">
                {formatCurrency(item.valorPrevistoAjustado)}
              </strong>
            </div>

            <div>
              <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Soma das NFS-e Selecionadas:</span>
              <strong className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatCurrency(novoValorBrutoEmitido)} ({selectedNfIds.length} notas)
              </strong>
            </div>

            <div>
              <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Nova Diferença:</span>
              <strong className={`text-xs font-bold tabular-nums ${novaDiferenca === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {novaDiferenca > 0 ? `+${formatCurrency(novaDiferenca)}` : formatCurrency(novaDiferenca)}
              </strong>
            </div>
          </div>

          {/* Quick Desvincular Action */}
          {isInitiallyVinculado && selectedNfIds.length > 0 && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center justify-between">
              <span className="text-xs text-rose-800 dark:text-rose-300 font-medium">
                Este registro possui {selectedNfIds.length} NFS-e vinculada(s).
              </span>
              <button
                type="button"
                onClick={handleDesvincularTodas}
                className="px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-900/80 hover:bg-rose-200 rounded-lg transition cursor-pointer flex items-center gap-1"
              >
                <Unlink className="w-3.5 h-3.5" />
                Desvincular Todas
              </button>
            </div>
          )}

          {/* List of Candidate NFs */}
          <div>
            <h3 className="font-bold text-xs text-[#101828] dark:text-slate-200 uppercase tracking-wider mb-2">
              Selecione as Notas Fiscais Emitidas ({nfsCandidatas.length} disponíveis na competência)
            </h3>

            <div className="max-h-52 overflow-y-auto space-y-2 pr-1 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-2 bg-slate-50/50 dark:bg-slate-900/40">
              {nfsCandidatas.length === 0 ? (
                <p className="p-4 text-center text-[#526175]">Nenhuma NFS-e disponível na competência {item.competencia}.</p>
              ) : (
                nfsCandidatas.map((nf) => {
                  const isSelected = selectedNfIds.includes(nf.id);

                  // Check if this NF is already linked to ANOTHER conciliation record
                  const jaVinculadaOutro = todosItensConciliacao.find(
                    (other) => other.id !== item.id && other.nfsEIds.includes(nf.id)
                  );

                  return (
                    <div
                      key={nf.id}
                      onClick={() => toggleSelectNf(nf.id)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-400 dark:border-blue-700'
                          : 'bg-white dark:bg-slate-900 border-[#DDE3EA] dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // handled by div click
                          className="w-4 h-4 text-[#FB6F08] rounded cursor-pointer"
                        />
                        <div>
                          <div className="font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
                            <span>NFS-e #{nf.numeroNF || 'Sem nº'}</span>
                            <span className="text-[10px] font-normal text-[#526175] dark:text-slate-400">({nf.empresaEmissoraNome})</span>
                          </div>
                          <div className="text-[11px] text-[#526175] dark:text-slate-400 mt-0.5">
                            Tomador: {nf.clienteNome} &bull; Serv: {nf.tipoServico} &bull; Emissão: {nf.dataEmissao ? formatDate(nf.dataEmissao) : 'Sem data'}
                          </div>

                          {jaVinculadaOutro && (
                            <div className="mt-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              Atenção: Já vinculada ao item do cliente {jaVinculadaOutro.clienteNome} ({jaVinculadaOutro.codigoContrato}).
                            </div>
                          )}
                        </div>
                      </div>

                      <strong className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {formatCurrency(nf.valorBruto)}
                      </strong>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Justification Field (Required when unlinking) */}
          {(isUnlinkingAny || (isInitiallyVinculado && selectedNfIds.length === 0)) && (
            <div className="p-4 bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl space-y-2">
              <label className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Justificativa para o Desvínculo de NFS-e (Obrigatória) *
              </label>
              <textarea
                value={justificativa}
                onChange={(e) => {
                  setJustificativa(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="Informe o motivo da desvinculação da nota fiscal para registro no histórico de auditoria..."
                rows={2}
                className="w-full text-xs p-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/80 border border-rose-300 text-rose-800 dark:text-rose-300 rounded-xl font-bold text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

        </div>

        {/* Footer Actions (Fixed Bottom) */}
        <div className="p-5 border-t border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 rounded-b-3xl flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#526175] dark:text-slate-400 font-medium">
            {selectedNfIds.length} nota(s) vinculada(s)
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-xl border border-[#DDE3EA] dark:border-slate-700 transition cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSave}
              className={`px-5 py-2 text-xs font-bold text-white rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer ${
                isInitiallyVinculado && selectedNfIds.length === 0
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isInitiallyVinculado && selectedNfIds.length === 0 ? 'Confirmar Desvínculo' : 'Salvar Vínculos'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
