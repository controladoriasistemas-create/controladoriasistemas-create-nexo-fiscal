import React, { useState, useEffect } from 'react';
import { 
  MovimentacaoMensal, 
  Contrato, 
  ClienteTomador, 
  LinhaServicoContrato,
  TipoMovimentacao,
  CaraterMovimentacao,
  OrigemMovimentacao,
  StatusMovimentacao
} from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { X, TrendingUp, TrendingDown, CheckCircle2, AlertCircle } from 'lucide-react';

interface MovimentacaoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mov: MovimentacaoMensal) => void;
  movEditing?: MovimentacaoMensal | null;
  contratoPreselected?: Contrato | null;
  clientes: ClienteTomador[];
  contratos: Contrato[];
  linhasServico: LinhaServicoContrato[];
}

export const MovimentacaoModal: React.FC<MovimentacaoModalProps> = ({
  isOpen,
  onClose,
  onSave,
  movEditing,
  contratoPreselected,
  clientes,
  contratos,
  linhasServico,
}) => {
  const [contratoId, setContratoId] = useState('');
  const [competenciaEfeito, setCompetenciaEfeito] = useState('08/2026');
  const [tipoMovimentacao, setTipoMovimentacao] = useState<TipoMovimentacao>('Aditivo contratual');
  const [linhaServicoId, setLinhaServicoId] = useState('Geral');
  const [valorAnterior, setValorAnterior] = useState<number>(0);
  const [valorAlteracao, setValorAlteracao] = useState<number>(0);
  const [carater, setCarater] = useState<CaraterMovimentacao>('Fixo');
  const [origem, setOrigem] = useState<OrigemMovimentacao>('Planilha local');
  const [motivo, setMotivo] = useState('');
  const [responsavel, setResponsavel] = useState('Guilherme Castro');
  const [dataRegistro, setDataRegistro] = useState('2026-07-23');
  const [documentoReferencia, setDocumentoReferencia] = useState('');
  const [status, setStatus] = useState<StatusMovimentacao>('pendente');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected contract
  const targetContrato = contratos.find((c) => c.id === contratoId);
  const contractLinhas = linhasServico.filter((ls) => ls.contratoId === contratoId);

  useEffect(() => {
    if (movEditing) {
      setContratoId(movEditing.contratoId || '');
      setCompetenciaEfeito(movEditing.competenciaEfeito || '08/2026');
      setTipoMovimentacao(movEditing.tipoMovimentacao || 'Aditivo contratual');
      setLinhaServicoId(movEditing.linhaServicoId || 'Geral');
      setValorAnterior(movEditing.valorAnterior || 0);
      setValorAlteracao(movEditing.valorAlteracao || 0);
      setCarater(movEditing.carater || 'Fixo');
      setOrigem(movEditing.origem || 'Planilha local');
      setMotivo(movEditing.motivo || '');
      setResponsavel(movEditing.responsavel || 'Guilherme Castro');
      setDataRegistro(movEditing.dataRegistro || '2026-07-23');
      setDocumentoReferencia(movEditing.documentoReferencia || '');
      setStatus(movEditing.status || 'pendente');
    } else {
      const initialContract = contratoPreselected || contratos[0];
      setContratoId(initialContract?.id || '');
      setCompetenciaEfeito('08/2026');
      setTipoMovimentacao('Aditivo contratual');
      setLinhaServicoId('Geral');
      setValorAnterior(initialContract?.valorMensalPrevisto || 0);
      setValorAlteracao(5000);
      setCarater('Fixo');
      setOrigem('Planilha local');
      setMotivo('');
      setResponsavel('Guilherme Castro');
      setDataRegistro(new Date().toISOString().split('T')[0]);
      setDocumentoReferencia('');
      setStatus('pendente');
    }
    setErrorMsg('');
  }, [movEditing, contratoPreselected, isOpen]);

  // Update valorAnterior when contract or service line changes
  useEffect(() => {
    if (!movEditing && targetContrato) {
      if (linhaServicoId === 'Geral') {
        setValorAnterior(targetContrato.valorMensalPrevisto || 0);
      } else {
        const line = contractLinhas.find((ls) => ls.id === linhaServicoId);
        if (line) {
          setValorAnterior(line.valorMensal || 0);
        }
      }
    }
  }, [contratoId, linhaServicoId, targetContrato]);

  if (!isOpen) return null;

  // Auto calculate novoValor based on rule:
  // Glosa and Desconto decrease value.
  // Acréscimo, Reajuste, Aditivo increase value.
  const isDecrease = tipoMovimentacao === 'Glosa' || tipoMovimentacao === 'Desconto eventual';
  const novoValorCalculado = isDecrease
    ? Math.max(0, valorAnterior - Math.abs(valorAlteracao))
    : valorAnterior + Math.abs(valorAlteracao);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!contratoId) {
      setErrorMsg('Selecione o contrato de origem.');
      return;
    }

    if (!motivo.trim()) {
      setErrorMsg('Informe o motivo ou justificativa da movimentação.');
      return;
    }

    const currentContrato = contratos.find((c) => c.id === contratoId);
    const selectedCliente = clientes.find((c) => c.id === currentContrato?.clienteId);
    const selectedLine = contractLinhas.find((ls) => ls.id === linhaServicoId);

    const newMov: MovimentacaoMensal = {
      id: movEditing?.id || `mov-${Date.now()}`,
      clienteId: currentContrato?.clienteId || '',
      clienteNome: selectedCliente?.nome || currentContrato?.clienteNome || '',
      contratoId,
      codigoContrato: currentContrato?.codigoContrato || '',
      competenciaEfeito,
      tipoMovimentacao,
      linhaServicoId,
      linhaServicoDescricao: linhaServicoId === 'Geral' ? 'Geral do Contrato' : selectedLine?.descricao,
      valorAnterior,
      valorAlteracao: isDecrease ? -Math.abs(valorAlteracao) : Math.abs(valorAlteracao),
      novoValor: novoValorCalculado,
      carater,
      origem,
      motivo: motivo.trim(),
      responsavel: responsavel.trim(),
      dataRegistro,
      dataRegistradaGCin: movEditing?.dataRegistradaGCin || dataRegistro,
      dataUltimaSincronizacao: movEditing?.dataUltimaSincronizacao || '23/07/2026 08:30',
      statusIntegracao: movEditing?.statusIntegracao || 'Sincronizado',
      documentoReferencia: documentoReferencia.trim() || 'Sem documento anexado',
      status,
    };

    onSave(newMov);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-xs text-slate-100 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${isDecrease ? 'bg-rose-950/80 border-rose-800/60 text-rose-400' : 'bg-emerald-950/80 border-emerald-800/60 text-emerald-400'}`}>
              {isDecrease ? <TrendingDown className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-100">
                {movEditing ? 'Editar Movimentação Mensal' : 'Lançar Movimentação Mensal'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Aditivos, reajustes, glosas ou acréscimos eventuais com impacto financeiro.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-rose-950/60 border border-rose-800/80 rounded-xl text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-xs">{errorMsg}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Contrato */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Contrato Afetado <span className="text-rose-400">*</span>
              </label>
              <select
                value={contratoId}
                onChange={(e) => setContratoId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              >
                <option value="">Selecione o contrato...</option>
                {contratos.map((ct) => (
                  <option key={ct.id} value={ct.id}>
                    {ct.codigoContrato} - {ct.clienteNome} ({formatCurrency(ct.valorMensalPrevisto)})
                  </option>
                ))}
              </select>
            </div>

            {/* Tipo de Movimentação */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Tipo de Movimentação <span className="text-rose-400">*</span>
              </label>
              <select
                value={tipoMovimentacao}
                onChange={(e) => setTipoMovimentacao(e.target.value as TipoMovimentacao)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Aditivo contratual">Aditivo contratual</option>
                <option value="Reajuste">Reajuste</option>
                <option value="Glosa">Glosa</option>
                <option value="Desconto eventual">Desconto eventual</option>
                <option value="Acréscimo eventual">Acréscimo eventual</option>
                <option value="Suspensão">Suspensão</option>
                <option value="Encerramento">Encerramento</option>
                <option value="Correção cadastral">Correção cadastral</option>
              </select>
            </div>

            {/* Competência de efeito */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Competência de Efeito
              </label>
              <input
                type="text"
                placeholder="MM/YYYY (Ex: 08/2026)"
                value={competenciaEfeito}
                onChange={(e) => setCompetenciaEfeito(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Linha de Serviço Afetada */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Linha de Serviço Afetada
              </label>
              <select
                value={linhaServicoId}
                onChange={(e) => setLinhaServicoId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Geral">Todas / Valor Global do Contrato</option>
                {contractLinhas.map((ls) => (
                  <option key={ls.id} value={ls.id}>
                    {ls.tipoServico.toUpperCase()} - {ls.descricao} ({formatCurrency(ls.valorMensal)})
                  </option>
                ))}
              </select>
            </div>

            {/* Valor Anterior */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Valor Anterior
              </label>
              <input
                type="number"
                step="0.01"
                value={valorAnterior}
                onChange={(e) => setValorAnterior(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Valor da Alteração */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Valor da Alteração (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={valorAlteracao}
                onChange={(e) => setValorAlteracao(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
              />
            </div>

            {/* Novo Valor Calculado Card */}
            <div className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">
                  Novo Valor Calculado ({isDecrease ? 'Redução' : 'Acréscimo'})
                </span>
                <span className={`text-base font-extrabold ${isDecrease ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {formatCurrency(novoValorCalculado)}
                </span>
              </div>
              <div className="text-right text-[11px] text-slate-400">
                <span>Anterior: {formatCurrency(valorAnterior)}</span>
                <span className="block font-semibold text-slate-300">
                  {isDecrease ? `- ${formatCurrency(valorAlteracao)}` : `+ ${formatCurrency(valorAlteracao)}`}
                </span>
              </div>
            </div>

            {/* Caráter: Fixo ou Eventual */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Caráter do Reajuste
              </label>
              <select
                value={carater}
                onChange={(e) => setCarater(e.target.value as CaraterMovimentacao)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Fixo">Fixo (Altera competências futuras)</option>
                <option value="Eventual">Eventual (Afeta somente esta competência)</option>
              </select>
            </div>

            {/* Origem */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Origem da Solicitação
              </label>
              <select
                value={origem}
                onChange={(e) => setOrigem(e.target.value as OrigemMovimentacao)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SharePoint">SharePoint</option>
                <option value="Planilha local">Planilha local</option>
                <option value="Comunicado">Comunicado</option>
                <option value="Comercial">Comercial</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            {/* Responsável */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Responsável pelo Lançamento
              </label>
              <input
                type="text"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Status da Movimentação
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusMovimentacao)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pendente">Pendente</option>
                <option value="aprovado">Aprovado</option>
                <option value="aplicado">Aplicado</option>
                <option value="rejeitado">Rejeitado</option>
              </select>
            </div>

            {/* Documento de referência */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Documento de Referência (Apenas Texto)
              </label>
              <input
                type="text"
                placeholder="Ex: Termo Aditivo Nº 02/2026, CI-2026/89 ou E-mail da Diretoria"
                value={documentoReferencia}
                onChange={(e) => setDocumentoReferencia(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Motivo */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Motivo / Justificativa Detalhada <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={2}
                required
                placeholder="Descreva detalhadamente o motivo da glosa, reajuste ou aditivo..."
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-md transition flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Salvar Movimentação</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
