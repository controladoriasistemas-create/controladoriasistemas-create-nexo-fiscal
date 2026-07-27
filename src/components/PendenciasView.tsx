import React, { useState } from 'react';
import { NotaFiscal, PerfilUsuario, StatusNF } from '../types';
import { formatCurrency, formatDate, STATUS_CONFIG, SERVICO_BADGE } from '../utils/formatters';
import { AlertTriangle, Clock, CheckCircle2, Eye, X } from 'lucide-react';

interface PendenciasViewProps {
  notasFiscais: NotaFiscal[];
  currentProfile: PerfilUsuario;
  onUpdateStatus: (id: string, newStatus: StatusNF, observacaoOuMotivo?: string) => void;
  onSelectNF: (nf: NotaFiscal) => void;
}

export const PendenciasView: React.FC<PendenciasViewProps> = ({
  notasFiscais,
  currentProfile,
  onUpdateStatus,
  onSelectNF,
}) => {
  const [filterType, setFilterType] = useState<'todas' | 'divergente' | 'aguardando' | 'liberado'>('todas');
  const [resolvingNf, setResolvingNf] = useState<NotaFiscal | null>(null);
  const [resolucaoTexto, setResolucaoTexto] = useState('');

  const pendenciasList = notasFiscais.filter((n) => {
    if (n.status === 'emitido' || n.status === 'cancelado') return false;
    if (filterType === 'divergente') return n.status === 'divergente';
    if (filterType === 'aguardando') return n.status === 'aguardando medição' || n.status === 'previsto';
    if (filterType === 'liberado') return n.status === 'liberado para emissão';
    return true;
  });

  const countDivergentes = notasFiscais.filter((n) => n.status === 'divergente').length;
  const countAguardando = notasFiscais.filter((n) => n.status === 'aguardando medição' || n.status === 'previsto').length;
  const countLiberados = notasFiscais.filter((n) => n.status === 'liberado para emissão').length;

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingNf) return;
    onUpdateStatus(resolvingNf.id, 'tratado', resolucaoTexto);
    setResolvingNf(null);
    setResolucaoTexto('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Central de Pendências, Divergências & Fila de Emissão
          </h1>
          <p className="text-xs text-[#526175] dark:text-slate-400 mt-1">
            Caixa de entrada operacional para a Controladoria e Faturamento resolverem travas fiscais.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex bg-slate-50 dark:bg-slate-900 p-1.5 rounded-2xl border border-[#DDE3EA] dark:border-slate-800 text-xs">
          <button
            onClick={() => setFilterType('todas')}
            className={`px-3 py-1.5 font-bold rounded-xl transition ${
              filterType === 'todas'
                ? 'bg-[#FB6F08] text-white shadow-xs'
                : 'text-[#526175] dark:text-slate-400 hover:text-[#101828] dark:hover:text-slate-100'
            }`}
          >
            Todas ({countDivergentes + countAguardando + countLiberados})
          </button>

          <button
            onClick={() => setFilterType('divergente')}
            className={`px-3 py-1.5 font-bold rounded-xl transition flex items-center gap-1 ${
              filterType === 'divergente'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-[#526175] dark:text-slate-400 hover:text-rose-600'
            }`}
          >
            Divergências ({countDivergentes})
          </button>

          <button
            onClick={() => setFilterType('aguardando')}
            className={`px-3 py-1.5 font-bold rounded-xl transition ${
              filterType === 'aguardando'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-[#526175] dark:text-slate-400 hover:text-amber-600'
            }`}
          >
            Medição/Previstas ({countAguardando})
          </button>

          <button
            onClick={() => setFilterType('liberado')}
            className={`px-3 py-1.5 font-bold rounded-xl transition ${
              filterType === 'liberado'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-[#526175] dark:text-slate-400 hover:text-emerald-600'
            }`}
          >
            Prontas p/ Emissão ({countLiberados})
          </button>
        </div>
      </div>

      {/* List of Pending Cards */}
      {pendenciasList.length === 0 ? (
        <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl p-12 text-center text-[#526175] dark:text-slate-400 shadow-xs">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#101828] dark:text-slate-200">Nenhuma pendência encontrada!</h3>
          <p className="text-xs text-[#526175] dark:text-slate-400 mt-1">Todos os lançamentos do filtro selecionado estão operando sem restrições.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendenciasList.map((nf) => {
            const statusInfo = STATUS_CONFIG[nf.status];
            const servicoInfo = SERVICO_BADGE[nf.tipoServico];
            const isDivergente = nf.status === 'divergente';

            return (
              <div
                key={nf.id}
                className={`bg-white dark:bg-[#0c1322] border rounded-3xl p-5 shadow-xs transition hover:shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isDivergente
                    ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/30 dark:bg-rose-950/20'
                    : 'border-[#DDE3EA] dark:border-slate-800/80'
                }`}
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#101828] dark:text-slate-100 bg-slate-100 dark:bg-slate-900 px-2.5 py-0.5 rounded-lg border border-[#DDE3EA] dark:border-slate-800">
                      NF #{nf.numeroNF || 'Aguardando'}
                    </span>

                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${statusInfo.badgeBg} ${statusInfo.badgeText}`}>
                      {statusInfo.label}
                    </span>

                    <span className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-full ${servicoInfo.bg} ${servicoInfo.text}`}>
                      {servicoInfo.label}
                    </span>

                    <span className="text-xs text-[#526175] dark:text-slate-400">
                      Comp: {nf.competencia}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#101828] dark:text-slate-100">
                      {nf.clienteNome}
                    </h3>
                    <p className="text-xs text-[#526175] dark:text-slate-400">
                      Emissora: <span className="font-medium text-[#101828] dark:text-slate-300">{nf.empresaEmissoraNome}</span> | Município: <span className="font-medium text-[#101828] dark:text-slate-300">{nf.municipioEmissor}</span>
                    </p>
                  </div>

                  {nf.divergenciaMotivo && (
                    <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/50 rounded-xl p-2.5 text-xs text-rose-800 dark:text-rose-200">
                      <strong>Motivo da Divergência:</strong> "{nf.divergenciaMotivo}"
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center md:items-end lg:items-center gap-4 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#DDE3EA] dark:border-slate-800">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-[#526175] dark:text-slate-400 block font-medium uppercase tracking-wider">Valor Bruto</span>
                    <span className="text-sm font-bold text-[#101828] dark:text-slate-100 tabular-nums">{formatCurrency(nf.valorBruto)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectNF(nf)}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#101828] dark:text-slate-200 rounded-xl border border-[#DDE3EA] dark:border-slate-800 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detalhes</span>
                    </button>

                    {isDivergente && (
                      <button
                        onClick={() => setResolvingNf(nf)}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-xs transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tratar</span>
                      </button>
                    )}

                    {nf.status === 'liberado para emissão' && (
                      <button
                        onClick={() => onUpdateStatus(nf.id, 'emitido', 'Emitido via Central de Pendências')}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Emitir</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Resolution Modal */}
      {resolvingNf && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs text-[#101828] dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-[#DDE3EA] dark:border-slate-800 pb-3">
              <span className="font-bold text-[#101828] dark:text-slate-100 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-500" />
                Registrar Tratamento de Divergência
              </span>
              <button onClick={() => setResolvingNf(null)} className="text-[#526175] hover:text-[#101828] dark:text-slate-400 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#526175] dark:text-slate-300">
              Descreva as tratativas realizadas junto à controladoria para regularizar a NFS-e do cliente <strong>{resolvingNf.clienteNome}</strong>.
            </p>

            <form onSubmit={handleResolveSubmit} className="space-y-3">
              <div>
                <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">Notas da Resolução / Justificativa *</label>
                <textarea
                  required
                  rows={3}
                  value={resolucaoTexto}
                  onChange={(e) => setResolucaoTexto(e.target.value)}
                  placeholder="Ex: Medição recalculada e aprovada pelo gestor da conta. Liberado para reemissão."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl p-2.5 text-xs text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#DDE3EA] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setResolvingNf(null)}
                  className="px-4 py-2 text-[#526175] dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-xs transition"
                >
                  Confirmar Tratamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
