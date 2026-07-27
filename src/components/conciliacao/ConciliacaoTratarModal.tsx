import React, { useState } from 'react';
import { X, ShieldCheck, AlertCircle, FileText, CheckCircle2, Lock } from 'lucide-react';
import { ItemConciliacao, TipoTratamento, PerfilUsuario } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface ConciliacaoTratarModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ItemConciliacao | null;
  currentProfile: PerfilUsuario;
  onSaveTreatment: (
    itemId: string,
    treatmentData: {
      tipoTratamento: TipoTratamento;
      justificativa: string;
      responsavel: string;
      documentoReferencia: string;
      resultado: string;
    }
  ) => void;
}

const TIPOS_TRATAMENTO: { value: TipoTratamento; label: string; desc: string }[] = [
  { value: 'emissão corrigida', label: 'Emissão corrigida', desc: 'Nota refaturada ou cancelada e substituída no portal municipal' },
  { value: 'diferença validada', label: 'Diferença validada', desc: 'Diferença aceita operacionalmente (ex: arredondamento ou retenção negociada)' },
  { value: 'glosa confirmada', label: 'Glosa confirmada', desc: 'Glosa do cliente aceita e espelhada na medição do GCin' },
  { value: 'movimentação aguardando GCin', label: 'Movimentação aguardando GCin', desc: 'Aditivo ou alteração em processamento no sistema legado' },
  { value: 'cadastro corrigido', label: 'Cadastro corrigido', desc: 'CNPJ, Razão Social ou Código Municipal de serviço reajustado' },
  { value: 'NFS-e cancelada e substituída', label: 'NFS-e cancelada e substituída', desc: 'Substituição efetuada na prefeitura' },
  { value: 'outro', label: 'Outro motivo', desc: 'Resolução mediante instrução específica da diretoria/controladoria' },
];

export const ConciliacaoTratarModal: React.FC<ConciliacaoTratarModalProps> = ({
  isOpen,
  onClose,
  item,
  currentProfile,
  onSaveTreatment,
}) => {
  if (!isOpen || !item) return null;

  const [tipoTratamento, setTipoTratamento] = useState<TipoTratamento>('diferença validada');
  const [justificativa, setJustificativa] = useState<string>('');
  const [responsavel, setResponsavel] = useState<string>(`Usuário (${currentProfile.toUpperCase()})`);
  const [documentoReferencia, setDocumentoReferencia] = useState<string>('');
  const [resultado, setResultado] = useState<string>('Divergência tratada e homologada fiscalmente.');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const nowString = new Date().toISOString().replace('T', ' ').substring(0, 16);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!justificativa.trim()) {
      setErrorMsg('A justificativa é obrigatória para registrar o tratamento da divergência.');
      return;
    }
    if (!responsavel.trim()) {
      setErrorMsg('O nome do responsável é obrigatório.');
      return;
    }

    onSaveTreatment(item.id, {
      tipoTratamento,
      justificativa: justificativa.trim(),
      responsavel: responsavel.trim(),
      documentoReferencia: documentoReferencia.trim(),
      resultado: resultado.trim(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl max-w-2xl w-full flex flex-col shadow-2xl transition-colors my-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80 rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#101828] dark:text-slate-100">
                Tratar Divergência de Conciliação
              </h2>
              <p className="text-xs text-[#526175] dark:text-slate-400">
                {item.clienteNome} &bull; Contrato: {item.codigoContrato}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          
          {/* Preservation Guarantee Note */}
          <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 rounded-2xl flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-blue-900 dark:text-blue-200">
              <strong>Garantia de Integridade Fiscal:</strong> Os valores originais do GCin ({formatCurrency(item.valorPrevistoAjustado)}) e do Portal Municipal ({formatCurrency(item.valorBrutoEmitidoTotal)}) e a diferença de ({formatCurrency(item.diferenca)}) serão preservados intactos no histórico de auditoria.
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Tipo de Tratamento */}
          <div>
            <label className="block font-bold text-[#101828] dark:text-slate-200 mb-1.5">
              Tipo de Tratamento <span className="text-rose-500">*</span>
            </label>
            <select
              value={tipoTratamento}
              onChange={(e) => setTipoTratamento(e.target.value as TipoTratamento)}
              className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-100 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            >
              {TIPOS_TRATAMENTO.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label} ({t.desc})
                </option>
              ))}
            </select>
          </div>

          {/* Justificativa Textarea */}
          <div>
            <label className="block font-bold text-[#101828] dark:text-slate-200 mb-1.5">
              Justificativa Detalhada <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              placeholder="Descreva a razão da divergência, o alinhamento com a diretoria/cliente e as ações adotadas..."
              value={justificativa}
              onChange={(e) => {
                setJustificativa(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            />
          </div>

          {/* Responsável, Data/Hora and Documento Referência */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#101828] dark:text-slate-200 mb-1">
                Responsável pelo Tratamento <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-100 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#101828] dark:text-slate-200 mb-1">
                Data e Hora do Registro
              </label>
              <input
                type="text"
                disabled
                value={nowString}
                className="w-full text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 text-slate-500 dark:text-slate-400 rounded-xl p-2.5 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Documento de Referência (Apenas texto) */}
          <div>
            <label className="block font-bold text-[#101828] dark:text-slate-200 mb-1">
              Documento de Referência (Texto / Protocolo)
            </label>
            <input
              type="text"
              placeholder="Ex: Processo PMV #88120/2026, Termo Aditivo #04, CI Controladoria #901"
              value={documentoReferencia}
              onChange={(e) => setDocumentoReferencia(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-100 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            />
            <span className="text-[10px] text-[#526175] dark:text-slate-400 mt-1 block">
              Registro textual de protocolo ou documento para auditoria interna.
            </span>
          </div>

          {/* Resultado */}
          <div>
            <label className="block font-bold text-[#101828] dark:text-slate-200 mb-1">
              Resultado Esperado / Conclusão
            </label>
            <input
              type="text"
              value={resultado}
              onChange={(e) => setResultado(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-100 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-[#DDE3EA] dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-xl border border-[#DDE3EA] dark:border-slate-700 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#FB6F08] hover:bg-[#e05f00] rounded-xl transition shadow-xs flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Marcar como Tratado
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
