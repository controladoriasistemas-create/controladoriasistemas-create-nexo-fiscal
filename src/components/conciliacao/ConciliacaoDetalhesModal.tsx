import React from 'react';
import { 
  X, 
  Scale, 
  FileText, 
  Database, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  History,
  Building2,
  Receipt
} from 'lucide-react';
import { ItemConciliacao } from '../../types';
import { formatCurrency, formatCNPJ, formatDate, formatPercent } from '../../utils/formatters';

interface ConciliacaoDetalhesModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ItemConciliacao | null;
  onOpenTratarModal: (item: ItemConciliacao) => void;
  onOpenVincularModal: (item: ItemConciliacao) => void;
  onOpenHistoricoModal: (item: ItemConciliacao) => void;
  canEdit: boolean;
}

export const ConciliacaoDetalhesModal: React.FC<ConciliacaoDetalhesModalProps> = ({
  isOpen,
  onClose,
  item,
  onOpenTratarModal,
  onOpenVincularModal,
  onOpenHistoricoModal,
  canEdit,
}) => {
  if (!isOpen || !item) return null;

  const isDivergente = item.situacao === 'Divergente' || item.situacao === 'Não vinculado';
  const isValorDivergente = Math.abs(item.diferenca) > 0.01;
  const isServicoDivergente = item.motivoDivergencia === 'Serviço divergente';
  const isClienteDivergente = item.motivoDivergencia === 'Cliente não localizado';
  const isContratoDivergente = item.motivoDivergencia === 'Contrato não localizado';

  // Retenções estimadas = Valor Bruto - Valor Líquido
  const retencoesCalculadas = Math.max(0, item.valorBrutoEmitidoTotal - item.valorLiquidoEmitidoTotal);

  // Diferença percentual
  const diferencaPct = item.valorPrevistoAjustado > 0 ? (item.diferenca / item.valorPrevistoAjustado) * 100 : 0;
  const isVinculado = item.nfsEIds && item.nfsEIds.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl transition-colors my-auto overflow-hidden">
        
        {/* Modal Header (Fixed Top) */}
        <div className="p-5 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80 rounded-t-3xl shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Competência: {item.competencia}
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-lg ${
                  item.situacao === 'Conciliado' || item.situacao === 'Tratado'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                    : item.situacao === 'Pendente de emissão'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                }`}>
                  {item.situacao}
                </span>
                {item.etapaDivergencia && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300">
                    Etapa: {item.etapaDivergencia}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-[#101828] dark:text-slate-100 mt-1">
                Painel Comparativo de Conciliação — {item.clienteNome}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body (Scrollable Content) */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 min-h-0 text-xs">
          
          {/* Side-by-Side Comparison Grid: GCin vs Portal Municipal */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* LADO 1: Previsto — GCin */}
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#DDE3EA] dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
                  <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Previsto — GCin
                </span>
                <span className="text-[10px] font-mono bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 px-2 py-0.5 rounded-md">
                  Simulação Base GCin
                </span>
              </div>

              <div className="space-y-2.5">
                {/* Cliente e CNPJ */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Cliente & CNPJ:</span>
                  <strong className={`text-xs block ${isClienteDivergente ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-100/60 p-1.5 rounded-lg border border-rose-200' : 'text-[#101828] dark:text-slate-200'}`}>
                    {item.clienteNome}
                  </strong>
                  <span className="text-[10px] font-mono text-[#526175] dark:text-slate-400">CNPJ: {formatCNPJ(item.cnpjTomador)}</span>
                </div>

                {/* Empresa Emissora */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Empresa emissora:</span>
                  <strong className="text-xs text-[#101828] dark:text-slate-200 block">
                    {item.empresaEmissoraNome}
                  </strong>
                </div>

                {/* Contrato */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Contrato:</span>
                  <strong className={`text-xs block ${isContratoDivergente ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-100/60 p-1.5 rounded-lg border border-rose-200' : 'text-[#101828] dark:text-slate-200'}`}>
                    {item.codigoContrato}
                  </strong>
                </div>

                {/* Linha de Serviço */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Linha de Serviço:</span>
                  <strong className={`text-xs block ${isServicoDivergente ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-100/60 p-1.5 rounded-lg border border-rose-200' : 'text-[#101828] dark:text-slate-200'}`}>
                    {item.linhaServicoDescricao}
                  </strong>
                </div>

                {/* Competência */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Competência:</span>
                  <strong className="text-xs text-[#101828] dark:text-slate-200 block">
                    {item.competencia}
                  </strong>
                </div>

                {/* Valorações Financeiras GCin */}
                <div className="pt-2 border-t border-[#DDE3EA] dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#526175] dark:text-slate-400 font-medium">Valor Original:</span>
                    <strong className="text-[#101828] dark:text-slate-200 tabular-nums">{formatCurrency(item.valorContratualBase)}</strong>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#526175] dark:text-slate-400 font-medium">Movimentações da Competência:</span>
                    <strong className={`tabular-nums ${item.movimentacoesAjustes < 0 ? 'text-rose-600 dark:text-rose-400' : item.movimentacoesAjustes > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                      {item.movimentacoesAjustes > 0 ? `+${formatCurrency(item.movimentacoesAjustes)}` : formatCurrency(item.movimentacoesAjustes)}
                    </strong>
                  </div>

                  <div className="p-2.5 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 rounded-xl flex items-center justify-between mt-2">
                    <span className="text-xs font-bold text-blue-950 dark:text-blue-200">Valor Previsto Ajustado:</span>
                    <strong className="text-sm font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                      {formatCurrency(item.valorPrevistoAjustado)}
                    </strong>
                  </div>
                </div>

              </div>
            </div>

            {/* LADO 2: Emitido — Portal Municipal */}
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#DDE3EA] dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-sm">
                  <Receipt className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Emitido — Portal Municipal
                </span>
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 px-2 py-0.5 rounded-md">
                  Prefeitura de {item.municipioEmissor}
                </span>
              </div>

              <div className="space-y-2.5">
                {/* Número NFS-e & Data Emissão */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Número da NFS-e:</span>
                    <strong className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block">
                      {item.numerosNFSE.length > 0 ? item.numerosNFSE.join(', ') : 'Pendente de emissão'}
                    </strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Data de Emissão:</span>
                    <strong className="text-xs text-[#101828] dark:text-slate-200 block">
                      {item.dataEmissao ? formatDate(item.dataEmissao) : 'Aguardando emissão'}
                    </strong>
                  </div>
                </div>

                {/* Município */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Município Emissor:</span>
                  <strong className="text-xs text-[#101828] dark:text-slate-200 block">
                    {item.municipioEmissor}
                  </strong>
                </div>

                {/* Cliente Tomador */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Cliente Tomador (Portal):</span>
                  <strong className={`text-xs block ${isClienteDivergente ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-100/60 p-1.5 rounded-lg border border-rose-200' : 'text-[#101828] dark:text-slate-200'}`}>
                    {item.clienteNome}
                  </strong>
                </div>

                {/* Serviço Constante na Nota */}
                <div>
                  <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block">Serviço Constante na NFS-e:</span>
                  <strong className={`text-xs block ${isServicoDivergente ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-100/60 p-1.5 rounded-lg border border-rose-200' : 'text-[#101828] dark:text-slate-200'}`}>
                    {item.linhaServicoDescricao} ({item.tipoServico.toUpperCase()})
                  </strong>
                </div>

                {/* Valorações Financeiras Portal */}
                <div className="pt-2 border-t border-[#DDE3EA] dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#526175] dark:text-slate-400 font-medium">Valor Bruto Emitido:</span>
                    <strong className={`tabular-nums ${isValorDivergente ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-100/60 px-2 py-0.5 rounded-md' : 'text-emerald-600 dark:text-emerald-400 font-bold'}`}>
                      {formatCurrency(item.valorBrutoEmitidoTotal)}
                    </strong>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#526175] dark:text-slate-400 font-medium">Retenções Destacadas:</span>
                    <strong className="text-amber-700 dark:text-amber-400 font-medium tabular-nums">
                      {formatCurrency(retencoesCalculadas)}
                    </strong>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#526175] dark:text-slate-400 font-medium">Valor Líquido Emitido:</span>
                    <strong className="text-sky-600 dark:text-sky-400 font-bold tabular-nums">
                      {formatCurrency(item.valorLiquidoEmitidoTotal)}
                    </strong>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-2 border-t border-[#DDE3EA] dark:border-slate-800">
                    <span className="text-[#526175] dark:text-slate-400 font-medium">Situação da NFS-e:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {item.numerosNFSE.join(', ').includes('Cancelada') 
                        ? 'NFS-e Cancelada no Portal' 
                        : item.valorBrutoEmitidoTotal > 0 
                        ? 'Ativa e Processada' 
                        : 'Pendente de Emissão'}
                    </span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* RESULTADO DA COMPARAÇÃO (Requirement 4) */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDE3EA] dark:border-slate-800">
              <span className="font-bold text-sm text-[#101828] dark:text-slate-100 flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#FB6F08]" />
                Resultado da Comparação
              </span>
              <span className={`px-3 py-1 text-xs font-bold rounded-xl ${
                item.situacao === 'Conciliado' || item.situacao === 'Tratado'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                  : item.situacao === 'Pendente de emissão'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
              }`}>
                {item.situacao}
              </span>
            </div>

            {/* Demais detalhes da comparação */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Previsto Ajustado</span>
                <strong className="text-sm font-bold text-blue-700 dark:text-blue-300 tabular-nums block mt-0.5">
                  {formatCurrency(item.valorPrevistoAjustado)}
                </strong>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Bruto Emitido</span>
                <strong className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums block mt-0.5">
                  {formatCurrency(item.valorBrutoEmitidoTotal)}
                </strong>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Diferença em Reais</span>
                <strong className={`text-sm font-bold tabular-nums block mt-0.5 ${
                  item.diferenca === 0 
                    ? 'text-emerald-600 dark:text-emerald-400' 
                    : item.diferenca < 0 
                    ? 'text-amber-600 dark:text-amber-400' 
                    : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {item.diferenca > 0 ? `+${formatCurrency(item.diferenca)}` : formatCurrency(item.diferenca)}
                </strong>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Diferença Percentual</span>
                <strong className={`text-sm font-bold tabular-nums block mt-0.5 ${
                  diferencaPct === 0 
                    ? 'text-emerald-600 dark:text-emerald-400' 
                    : diferencaPct < 0 
                    ? 'text-amber-600 dark:text-amber-400' 
                    : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {diferencaPct > 0 ? `+${formatPercent(diferencaPct, 2)}` : formatPercent(diferencaPct, 2)}
                </strong>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Motivo da Divergência</span>
                <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 block mt-0.5">
                  {item.motivoDivergencia}
                </strong>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Situação</span>
                <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 block mt-0.5">
                  {item.situacao} {item.etapaDivergencia ? `(${item.etapaDivergencia})` : ''}
                </strong>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl sm:col-span-2">
                <span className="text-[10px] text-[#526175] dark:text-slate-400 font-bold block uppercase">Responsável Atual</span>
                <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 block mt-0.5">
                  {item.responsavel || 'Não atribuído'}
                </strong>
              </div>
            </div>

            {/* Sub-exemplo em destaque visual */}
            <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[#526175] dark:text-slate-400 font-medium">Demonstrativo da Diferença:</span>
              <span className="font-mono font-bold text-[#101828] dark:text-slate-100">
                {formatCurrency(item.valorBrutoEmitidoTotal)} &minus; {formatCurrency(item.valorPrevistoAjustado)} ={' '}
                <span className={item.diferenca >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {item.diferenca > 0 ? `+${formatCurrency(item.diferenca)}` : formatCurrency(item.diferenca)}
                </span>{' '}
                (<span className={diferencaPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {diferencaPct > 0 ? `+${formatPercent(diferencaPct, 2)}` : formatPercent(diferencaPct, 2)}
                </span>)
              </span>
            </div>

            {/* Justificativa e Histórico */}
            <div className="pt-3 border-t border-[#DDE3EA] dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#101828] dark:text-slate-200">
                  Justificativa Operacional / Histórico de Auditoria
                </span>
                <button
                  onClick={() => onOpenHistoricoModal(item)}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                  Ver Histórico Completo ({item.historico.length})
                </button>
              </div>
              <p className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-[#DDE3EA] dark:border-slate-800 text-xs text-[#526175] dark:text-slate-300">
                {item.justificativa || 'Nenhuma observação registrada.'}
              </p>
            </div>
          </div>

        </div>

        {/* Modal Footer with Profile Permitted Actions (Fixed Bottom) */}
        <div className="p-5 border-t border-[#DDE3EA] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 rounded-b-3xl flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-xl border border-[#DDE3EA] dark:border-slate-700 transition cursor-pointer"
          >
            Fechar Painel
          </button>

          <div className="flex items-center gap-2">
            {canEdit ? (
              <>
                <button
                  onClick={() => onOpenVincularModal(item)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer border ${
                    isVinculado
                      ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/80 hover:bg-rose-100 border-rose-300 dark:border-rose-800'
                      : 'text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/80 hover:bg-blue-200 border-blue-300 dark:border-blue-800'
                  }`}
                >
                  {isVinculado ? 'Desvincular NFS-e' : 'Vincular NFS-e'}
                </button>

                <button
                  onClick={() => onOpenTratarModal(item)}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#FB6F08] hover:bg-[#e05f00] rounded-xl transition shadow-xs cursor-pointer"
                >
                  Tratar Divergência
                </button>
              </>
            ) : (
              <span className="text-xs font-medium text-slate-500 italic">
                Ações restritas ao perfil de consulta (Liderança)
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
