import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Target, 
  AlertTriangle, 
  Clock, 
  Unlink, 
  UserX, 
  ArrowRight 
} from 'lucide-react';
import { ItemConciliacao } from '../../types';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface ConciliacaoPrioridadesProps {
  items: ItemConciliacao[];
  metaOperacional?: number;
  onSelectItem: (item: ItemConciliacao) => void;
  onSelectTab: (tab: string) => void;
}

export const ConciliacaoPrioridades: React.FC<ConciliacaoPrioridadesProps> = ({
  items,
  metaOperacional = 85,
  onSelectItem,
  onSelectTab,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);

  // 1. Maiores valores pendentes (Pendente de emissão sorted desc por valorPrevistoAjustado)
  const maioresPendentes = items
    .filter((i) => i.situacao === 'Pendente de emissão')
    .sort((a, b) => b.valorPrevistoAjustado - a.valorPrevistoAjustado)
    .slice(0, 3);

  // 2. Divergências mais recentes/críticas
  const divergenciasAbertas = items
    .filter((i) => i.situacao === 'Divergente')
    .slice(0, 3);

  // 3. Clientes com divergência de cadastro ou não vinculados
  const clientesComDivergenciaCadastro = items.filter(
    (i) => i.motivoDivergencia === 'Cliente não localizado' || i.motivoDivergencia === 'Contrato não localizado'
  );

  // 4. NFS-e Não Vinculadas
  const nfseNaoVinculadas = items.filter(
    (i) => i.situacao === 'Não vinculado' || i.motivoDivergencia === 'NFS-e duplicada'
  );

  // Cálculo da Meta Operacional exclusivamente por QUANTIDADE de NFS-e (Requirement 2)
  const qtdNfPrevistas = items.length; // 13
  const qtdNfEmitidas = items.filter((i) => i.nfsEIds && i.nfsEIds.length > 0 && i.valorBrutoEmitidoTotal > 0).length; // 10
  const progressoOperacional = qtdNfPrevistas > 0 ? (qtdNfEmitidas / qtdNfPrevistas) * 100 : 0; // 76.9%
  
  // Para atingir 85%, precisamos de ceil(0.85 * 13) = 12 NFS-e emitidas
  const qtdNecessariaMeta = Math.ceil((metaOperacional / 100) * qtdNfPrevistas); // 12
  const faltamNfseParaMeta = Math.max(0, qtdNecessariaMeta - qtdNfEmitidas); // 2

  return (
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden transition-colors">
      
      {/* Header Bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 bg-slate-50/80 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900 border-b border-[#DDE3EA] dark:border-slate-800/80 flex items-center justify-between text-left transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
              Prioridades da Competência
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300">
                Ação Requerida
              </span>
            </h3>
            <p className="text-[11px] text-[#526175] dark:text-slate-400">
              Acompanhamento focal para atingir a meta operacional de {metaOperacional}% e tratar divergências.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#101828] dark:text-slate-200 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-[#DDE3EA] dark:border-slate-700">
            <span>Meta Operacional {metaOperacional}%: <strong>{formatPercent(progressoOperacional)}</strong> ({qtdNfEmitidas}/{qtdNfPrevistas} NFS-e)</span>
          </div>
          {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </div>
      </button>

      {/* Body Content */}
      {isOpen && (
        <div className="p-5 space-y-6">
          
          {/* Progress Bar towards Meta Operacional strictly by NFS-e count */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-[#101828] dark:text-slate-200 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#FB6F08]" />
                Meta Operacional: Capturar pelo menos {metaOperacional}% das NFS-e esperadas ({qtdNecessariaMeta} notas)
              </span>
              <span className="text-xs font-bold tabular-nums text-[#101828] dark:text-slate-200">
                Realizado: <strong className="text-[#FB6F08]">{formatPercent(progressoOperacional)}</strong> &bull; {qtdNfEmitidas} de {qtdNfPrevistas} emitidas
              </span>
            </div>

            <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-[#FB6F08] transition-all duration-500"
                style={{ width: `${Math.min(100, progressoOperacional)}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[11px] font-medium text-[#526175] dark:text-slate-400 mt-2">
              <span className="text-amber-700 dark:text-amber-400 font-bold">
                Status: Abaixo da meta operacional
              </span>
              <span>
                Faltam <strong>{faltamNfseParaMeta} NFS-e</strong> para atingir a meta mínima de {metaOperacional}% ({qtdNecessariaMeta}/{qtdNfPrevistas}).
              </span>
            </div>
          </div>

          {/* 4 Priority Columns Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Column 1: Maiores Valores Pendentes */}
            <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 rounded-2xl p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Maiores Valores Pendentes
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                    {maioresPendentes.length}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {maioresPendentes.length === 0 ? (
                    <p className="text-[11px] text-slate-500">Nenhum valor aguardando captura.</p>
                  ) : (
                    maioresPendentes.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className="p-2 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-xl hover:border-amber-400 transition cursor-pointer"
                      >
                        <div className="font-bold text-[#101828] dark:text-slate-100 truncate">{item.clienteNome}</div>
                        <div className="flex justify-between items-center text-[11px] mt-0.5">
                          <span className="text-[#526175] dark:text-slate-400">{item.linhaServicoDescricao}</span>
                          <strong className="text-amber-700 dark:text-amber-400 font-bold tabular-nums">
                            {formatCurrency(item.valorPrevistoAjustado)}
                          </strong>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => onSelectTab('Pendentes de emissão')}
                className="mt-3 text-[11px] font-bold text-amber-800 dark:text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Ver todos os pendentes <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Column 2: Divergências Mais Críticas */}
            <div className="bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 rounded-2xl p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-rose-900 dark:text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    Divergências Abertas
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300">
                    {divergenciasAbertas.length}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {divergenciasAbertas.length === 0 ? (
                    <p className="text-[11px] text-slate-500">Sem divergências abertas.</p>
                  ) : (
                    divergenciasAbertas.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className="p-2 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800/60 rounded-xl hover:border-rose-400 transition cursor-pointer"
                      >
                        <div className="font-bold text-[#101828] dark:text-slate-100 truncate">{item.clienteNome}</div>
                        <div className="flex justify-between items-center text-[11px] mt-0.5">
                          <span className="text-rose-700 dark:text-rose-400 font-medium">{item.motivoDivergencia}</span>
                          <strong className="text-rose-700 dark:text-rose-400 font-bold tabular-nums">
                            {formatCurrency(Math.abs(item.diferenca))}
                          </strong>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => onSelectTab('Divergências')}
                className="mt-3 text-[11px] font-bold text-rose-800 dark:text-rose-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Tratar divergências <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Column 3: Clientes sem Mapeamento */}
            <div className="bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/80 dark:border-purple-900/40 rounded-2xl p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                    <UserX className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    Divergência Cadastral
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300">
                    {clientesComDivergenciaCadastro.length}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {clientesComDivergenciaCadastro.length === 0 ? (
                    <p className="text-[11px] text-slate-500">Todos os clientes mapeados.</p>
                  ) : (
                    clientesComDivergenciaCadastro.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className="p-2 bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 rounded-xl hover:border-purple-400 transition cursor-pointer"
                      >
                        <div className="font-bold text-[#101828] dark:text-slate-100 truncate">{item.clienteNome}</div>
                        <div className="text-[10px] font-mono text-purple-700 dark:text-purple-300">{item.motivoDivergencia}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => onSelectTab('Divergências')}
                className="mt-3 text-[11px] font-bold text-purple-800 dark:text-purple-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Corrigir cadastros <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Column 4: NFS-e Não Vinculadas */}
            <div className="bg-sky-50/50 dark:bg-sky-950/20 border border-sky-200/80 dark:border-sky-900/40 rounded-2xl p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-sky-900 dark:text-sky-300 flex items-center gap-1.5">
                    <Unlink className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    NFS-e Não Vinculadas
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300">
                    {nfseNaoVinculadas.length}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {nfseNaoVinculadas.length === 0 ? (
                    <p className="text-[11px] text-slate-500">Todas as notas estão vinculadas.</p>
                  ) : (
                    nfseNaoVinculadas.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className="p-2 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/60 rounded-xl hover:border-sky-400 transition cursor-pointer"
                      >
                        <div className="font-bold text-[#101828] dark:text-slate-100 truncate">
                          NFS-e {item.numerosNFSE.join(', ') || 'Órfã'}
                        </div>
                        <div className="flex justify-between items-center text-[10px] mt-0.5">
                          <span className="text-[#526175] dark:text-slate-400">{item.empresaEmissoraNome}</span>
                          <strong className="text-sky-700 dark:text-sky-400 font-bold">
                            {formatCurrency(item.valorBrutoEmitidoTotal)}
                          </strong>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => onSelectTab('Não vinculados')}
                className="mt-3 text-[11px] font-bold text-sky-800 dark:text-sky-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Vincular notas <ArrowRight className="w-3 h-3" />
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
