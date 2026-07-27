import React, { useState, useEffect } from 'react';
import { NotaFiscal, EmpresaEmissora, ClienteTomador, TipoServico, Municipio, StatusNF, PerfilUsuario, RetencoesDetail } from '../types';
import { formatCurrency, formatCNPJ, calculateTotalRetencoes } from '../utils/formatters';
import { X, Save, Calculator, History, AlertTriangle, FileText } from 'lucide-react';

interface NFModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialNF?: NotaFiscal | null;
  empresas: EmpresaEmissora[];
  clientes: ClienteTomador[];
  allNFs?: NotaFiscal[];
  competenciaPadrao: string;
  currentProfile: PerfilUsuario;
  onSave: (nfData: NotaFiscal) => void;
  onDelete?: (id: string) => void;
}

export const NFModal: React.FC<NFModalProps> = ({
  isOpen,
  onClose,
  initialNF,
  empresas,
  clientes,
  allNFs = [],
  competenciaPadrao,
  currentProfile,
  onSave,
  onDelete,
}) => {
  const isEditing = Boolean(initialNF);

  // Core fields
  const [numeroNF, setNumeroNF] = useState('');
  const [empresaEmissoraId, setEmpresaEmissoraId] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [cnpjTomador, setCnpjTomador] = useState('');
  const [competencia, setCompetencia] = useState('07/2026');
  const [dataEmissao, setDataEmissao] = useState('');
  const [municipioEmissor, setMunicipioEmissor] = useState<Municipio>('Vitória');
  const [tipoServico, setTipoServico] = useState<TipoServico>('mão de obra');
  const [status, setStatus] = useState<StatusNF>('previsto');
  const [observacoes, setObservacoes] = useState('');
  const [divergenciaMotivo, setDivergenciaMotivo] = useState('');
  const [cancelamentoMotivo, setCancelamentoMotivo] = useState('');
  const [responsavelNome, setResponsavelNome] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Financial values
  const [valorPrevisto, setValorPrevisto] = useState<number>(0);
  const [valorBruto, setValorBruto] = useState<number>(0);

  // Separate retention fields in Reais (R$)
  const [issValor, setIssValor] = useState<number>(0);
  const [inssValor, setInssValor] = useState<number>(0);
  const [irrfValor, setIrrfValor] = useState<number>(0);
  const [pisValor, setPisValor] = useState<number>(0);
  const [cofinsValor, setCofinsValor] = useState<number>(0);
  const [csllValor, setCsllValor] = useState<number>(0);
  const [outrasValor, setOutrasValor] = useState<number>(0);

  // Initialize form state
  useEffect(() => {
    setValidationError(null);
    if (initialNF) {
      setNumeroNF(initialNF.numeroNF || '');
      setEmpresaEmissoraId(initialNF.empresaEmissoraId);
      setClienteId(initialNF.clienteId);
      setCnpjTomador(initialNF.cnpjTomador ? formatCNPJ(initialNF.cnpjTomador) : '');
      setCompetencia(initialNF.competencia);
      setDataEmissao(initialNF.dataEmissao || '');
      setMunicipioEmissor(initialNF.municipioEmissor);
      setTipoServico(initialNF.tipoServico);
      setValorPrevisto(initialNF.valorPrevisto || 0);
      setValorBruto(initialNF.valorBruto || 0);
      setStatus(initialNF.status);
      setObservacoes(initialNF.observacoes || '');
      setDivergenciaMotivo(initialNF.divergenciaMotivo || '');
      setCancelamentoMotivo(initialNF.cancelamentoMotivo || '');

      const ret = initialNF.retencoes || {};
      setIssValor(ret.issValor || 0);
      setInssValor(ret.inssValor || 0);
      setIrrfValor(ret.irrfValor || 0);
      setPisValor(ret.pisValor || 0);
      setCofinsValor(ret.cofinsValor || 0);
      setCsllValor(ret.csllValor || 0);
      setOutrasValor(ret.outrasValor || 0);

      const lastHist = initialNF.historico && initialNF.historico.length > 0
        ? initialNF.historico[initialNF.historico.length - 1].usuarioNome
        : `Analista (${currentProfile.toUpperCase()})`;
      setResponsavelNome(lastHist);
    } else {
      const empDefault = empresas[0] || { id: '', municipioSede: 'Vitória' };
      const cliDefault = clientes[0] || { id: '', cnpj: '', tipoServicoPadrao: 'mão de obra' };

      setNumeroNF('');
      setEmpresaEmissoraId(empDefault.id);
      setClienteId(cliDefault.id);
      setCnpjTomador(formatCNPJ(cliDefault.cnpj || ''));
      setCompetencia(competenciaPadrao || '07/2026');
      setDataEmissao(new Date().toISOString().split('T')[0]);
      setMunicipioEmissor(empDefault.municipioSede || 'Vitória');
      setTipoServico(cliDefault.tipoServicoPadrao || 'mão de obra');
      setValorPrevisto(15000);
      setValorBruto(15000);
      setStatus('previsto');
      setObservacoes('');
      setDivergenciaMotivo('');
      setCancelamentoMotivo('');
      setResponsavelNome(`Analista (${currentProfile.toUpperCase()})`);

      // Auto-calculate default retentions
      autoCalculateRetentions(15000, empDefault.municipioSede || 'Vitória', cliDefault.tipoServicoPadrao || 'mão de obra');
    }
  }, [initialNF, isOpen, empresas, clientes, competenciaPadrao, currentProfile]);

  // Handle client selection change
  const handleClienteChange = (newCliId: string) => {
    setClienteId(newCliId);
    const cli = clientes.find((c) => c.id === newCliId);
    if (cli) {
      setCnpjTomador(formatCNPJ(cli.cnpj));
      if (cli.tipoServicoPadrao) {
        setTipoServico(cli.tipoServicoPadrao);
        autoCalculateRetentions(valorBruto, municipioEmissor, cli.tipoServicoPadrao);
      }
    }
  };

  // Auto-calculate retentions helper
  const autoCalculateRetentions = (bruto: number, muni: Municipio, serv: TipoServico) => {
    if (!bruto || bruto <= 0) {
      setIssValor(0);
      setInssValor(0);
      setIrrfValor(0);
      setPisValor(0);
      setCofinsValor(0);
      setCsllValor(0);
      setOutrasValor(0);
      return;
    }

    // ISS: Vitória (5%), Vila Velha (2% ou 5%)
    const issAliquota = muni === 'Vitória' ? 0.05 : 0.03;
    setIssValor(Number((bruto * issAliquota).toFixed(2)));

    // INSS: Mão de obra ou Portaria/Vigilância tem retenção INSS (11%)
    if (serv === 'mão de obra' || serv === 'portaria' || serv === 'vigilância') {
      setInssValor(Number((bruto * 0.11).toFixed(2)));
    } else {
      setInssValor(0);
    }

    // IRRF (1.5%)
    setIrrfValor(Number((bruto * 0.015).toFixed(2)));

    // PCC (4.65%) = PIS 0.65%, COFINS 3.0%, CSLL 1.0%
    setPisValor(Number((bruto * 0.0065).toFixed(2)));
    setCofinsValor(Number((bruto * 0.03).toFixed(2)));
    setCsllValor(Number((bruto * 0.01).toFixed(2)));
    setOutrasValor(0);
  };

  // Recalculate retentions button
  const handleRecalculateRetentions = () => {
    autoCalculateRetentions(valorBruto, municipioEmissor, tipoServico);
  };

  // Calculate totals dynamically
  const pisCofinsCsllValor = Number((pisValor + cofinsValor + csllValor).toFixed(2));
  const totalRetencoes = Number(
    calculateTotalRetencoes({
      issValor,
      inssValor,
      irrfValor,
      pisValor,
      cofinsValor,
      csllValor,
      outrasValor,
    }).toFixed(2)
  );

  const valorLiquido = Number(Math.max(0, valorBruto - totalRetencoes).toFixed(2));

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // 1. Validation for duplicate NF number
    if (numeroNF.trim() !== '') {
      const dup = allNFs.find(
        (n) => n.id !== initialNF?.id && n.empresaEmissoraId === empresaEmissoraId && n.numeroNF === numeroNF.trim()
      );
      if (dup) {
        setValidationError(`O número de Nota Fiscal ${numeroNF} já está cadastrado para esta empresa emissora.`);
        return;
      }
    }

    // 2. Validation for status "divergente" or "cancelado"
    if (status === 'divergente' && !divergenciaMotivo.trim()) {
      setValidationError('Por favor, especifique o motivo da divergência identificada.');
      return;
    }
    if (status === 'cancelado' && !cancelamentoMotivo.trim()) {
      setValidationError('Por favor, especifique a justificativa para o cancelamento da NFS-e.');
      return;
    }

    const empObj = empresas.find((e) => e.id === empresaEmissoraId);
    const cliObj = clientes.find((c) => c.id === clienteId);

    const retObj: RetencoesDetail = {
      issValor,
      inssValor,
      irrfValor,
      pisValor,
      cofinsValor,
      csllValor,
      pisCofinsCsllValor,
      outrasValor,
      totalRetencoes,
    };

    const nowIso = new Date().toISOString().replace('T', ' ').split('.')[0];
    const userRole = currentProfile.toUpperCase();

    const newHistItem = {
      id: `hist_${Date.now()}`,
      dataHora: nowIso,
      usuarioNome: responsavelNome || `Analista (${userRole})`,
      acao: isEditing ? 'Atualização de Parâmetros Fiscais' : 'Novo Lançamento Criado',
      status: status,
      detalhes: isEditing
        ? `Valores ajustados: Bruto ${formatCurrency(valorBruto)}, Retenções ${formatCurrency(totalRetencoes)}, Líquido ${formatCurrency(valorLiquido)}.`
        : `Lançamento fiscal inicial gravado para ${cliObj?.nome || 'Cliente'}.`,
    };

    const existingHist = initialNF?.historico || [];

    const savedNF: NotaFiscal = {
      id: initialNF?.id || `nf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      numeroNF: numeroNF.trim(),
      empresaEmissoraId,
      empresaEmissoraNome: empObj?.nome || 'Empresa Emissora',
      clienteId,
      clienteNome: cliObj?.nome || 'Cliente Tomador',
      cnpjTomador: cnpjTomador.replace(/\D/g, '') || cliObj?.cnpj || '',
      competencia,
      dataEmissao: dataEmissao || new Date().toISOString().split('T')[0],
      municipioEmissor,
      tipoServico,
      valorPrevisto: Number(valorPrevisto) || 0,
      valorBruto: Number(valorBruto) || 0,
      retencoes: retObj,
      valorLiquido,
      status,
      divergente: status === 'divergente',
      divergenciaMotivo: status === 'divergente' ? divergenciaMotivo : undefined,
      cancelamentoMotivo: status === 'cancelado' ? cancelamentoMotivo : undefined,
      observacoes,
      historico: [...existingHist, newHistItem],
    };

    onSave(savedNF);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl max-w-3xl w-full p-6 shadow-xl space-y-5 text-xs text-[#101828] dark:text-slate-100 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#DDE3EA] dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#FB6F08]" />
              <span>{isEditing ? `Editar Nota Fiscal #${numeroNF || 'S/N'}` : 'Novo Lançamento de Nota Fiscal (NFS-e)'}</span>
            </h2>
            <p className="text-[#526175] dark:text-slate-400 text-[11px] mt-0.5">
              Defina os parâmetros faturamento, tomador, tributação e retenções destacadas na fonte.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#526175] hover:text-[#101828] dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Validation Errors */}
        {validationError && (
          <div className="bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 p-3 rounded-2xl flex items-center gap-2 text-rose-800 dark:text-rose-200 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Grid Section 1: Core Identifiers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Número da NFS-e
              </label>
              <input
                type="text"
                placeholder="Ex: 1045 (deixe em branco p/ previsto)"
                value={numeroNF}
                onChange={(e) => setNumeroNF(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>

            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Competência Ref. *
              </label>
              <input
                type="text"
                required
                placeholder="MM/AAAA"
                value={competencia}
                onChange={(e) => setCompetencia(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>

            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Data de Emissão
              </label>
              <input
                type="date"
                value={dataEmissao}
                onChange={(e) => setDataEmissao(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>
          </div>

          {/* Grid Section 2: Parties & Services */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Empresa Emissora *
              </label>
              <select
                required
                value={empresaEmissoraId}
                onChange={(e) => {
                  setEmpresaEmissoraId(e.target.value);
                  const emp = empresas.find((x) => x.id === e.target.value);
                  if (emp) setMunicipioEmissor(emp.municipioSede);
                }}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              >
                {empresas.map((e) => (
                  <option key={e.id} value={e.id}>{e.sigla} - {e.nome}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Cliente Tomador *
              </label>
              <select
                required
                value={clienteId}
                onChange={(e) => handleClienteChange(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                CNPJ do Tomador
              </label>
              <input
                type="text"
                value={cnpjTomador}
                onChange={(e) => setCnpjTomador(e.target.value)}
                placeholder="00.000.000/0000-00"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>

            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Município Emissor *
              </label>
              <select
                required
                value={municipioEmissor}
                onChange={(e) => {
                  const m = e.target.value as Municipio;
                  setMunicipioEmissor(m);
                  autoCalculateRetentions(valorBruto, m, tipoServico);
                }}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              >
                <option value="Vitória">Vitória (ES)</option>
                <option value="Vila Velha">Vila Velha (ES)</option>
              </select>
            </div>

            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Tipo de Serviço *
              </label>
              <select
                required
                value={tipoServico}
                onChange={(e) => {
                  const s = e.target.value as TipoServico;
                  setTipoServico(s);
                  autoCalculateRetentions(valorBruto, municipioEmissor, s);
                }}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 uppercase focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              >
                <option value="mão de obra">Mão de obra</option>
                <option value="vigilância">Vigilância</option>
                <option value="CFTV">CFTV</option>
                <option value="portaria">Portaria</option>
                <option value="administração">Administração</option>
                <option value="outros">Outros</option>
              </select>
            </div>
          </div>

          {/* Grid Section 3: Financial Values & Retentions */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#DDE3EA] dark:border-slate-800 pb-2">
              <span className="font-bold text-[#101828] dark:text-slate-100 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#FB6F08]" />
                Detalhamento Financeiro & Retenções Tributárias (R$)
              </span>

              <button
                type="button"
                onClick={handleRecalculateRetentions}
                className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                Recalcular Alíquotas
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                  Valor Previsto / Medição (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={valorPrevisto}
                  onChange={(e) => setValorPrevisto(Number(e.target.value))}
                  className="w-full bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
                />
              </div>

              <div>
                <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                  Valor Bruto Emitido (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={valorBruto}
                  onChange={(e) => {
                    const vb = Number(e.target.value);
                    setValorBruto(vb);
                    autoCalculateRetentions(vb, municipioEmissor, tipoServico);
                  }}
                  className="w-full bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 font-bold text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
                />
              </div>
            </div>

            {/* Retention Inputs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div>
                <label className="block text-[10px] text-[#526175] dark:text-slate-400 font-bold mb-0.5">ISS (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={issValor}
                  onChange={(e) => setIssValor(Number(e.target.value))}
                  className="w-full bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 rounded-xl px-2.5 py-1 text-[#101828] dark:text-slate-100 text-right tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#526175] dark:text-slate-400 font-bold mb-0.5">INSS (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={inssValor}
                  onChange={(e) => setInssValor(Number(e.target.value))}
                  className="w-full bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 rounded-xl px-2.5 py-1 text-[#101828] dark:text-slate-100 text-right tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#526175] dark:text-slate-400 font-bold mb-0.5">IRRF (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={irrfValor}
                  onChange={(e) => setIrrfValor(Number(e.target.value))}
                  className="w-full bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 rounded-xl px-2.5 py-1 text-[#101828] dark:text-slate-100 text-right tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#526175] dark:text-slate-400 font-bold mb-0.5">PIS / COFINS / CSLL (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={pisCofinsCsllValor}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPisValor(Number((val * 0.14).toFixed(2)));
                    setCofinsValor(Number((val * 0.645).toFixed(2)));
                    setCsllValor(Number((val * 0.215).toFixed(2)));
                  }}
                  className="w-full bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 rounded-xl px-2.5 py-1 text-[#101828] dark:text-slate-100 text-right tabular-nums"
                />
              </div>
            </div>

            {/* Calculated Results Bar */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#DDE3EA] dark:border-slate-800 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#526175] dark:text-slate-400 font-bold">Total Retenções:</span>
                <span className="font-bold text-[#FB6F08] tabular-nums">{formatCurrency(totalRetencoes)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[#526175] dark:text-slate-400 font-bold">Valor Líquido a Receber:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm tabular-nums">{formatCurrency(valorLiquido)}</span>
              </div>
            </div>
          </div>

          {/* Grid Section 4: Status & Motivos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Situacão / Status da NFS-e *
              </label>
              <select
                required
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusNF)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 font-bold focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              >
                <option value="previsto">PREVISTO</option>
                <option value="aguardando medição">AGUARDANDO MEDIÇÃO</option>
                <option value="liberado para emissão">LIBERADO PARA EMISSÃO</option>
                <option value="emitido">EMITIDO</option>
                <option value="divergente">DIVERGENTE</option>
                <option value="cancelado">CANCELADO</option>
                <option value="tratado">TRATADO</option>
              </select>
            </div>

            {status === 'divergente' && (
              <div>
                <label className="block text-rose-600 dark:text-rose-400 font-bold mb-1">
                  Motivo da Divergência *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Inconsistência de valores ou medição..."
                  value={divergenciaMotivo}
                  onChange={(e) => setDivergenciaMotivo(e.target.value)}
                  className="w-full bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-xl px-3 py-2 text-rose-900 dark:text-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}

            {status === 'cancelado' && (
              <div>
                <label className="block text-rose-600 dark:text-rose-400 font-bold mb-1">
                  Motivo do Cancelamento *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Justificativa formal do cancelamento..."
                  value={cancelamentoMotivo}
                  onChange={(e) => setCancelamentoMotivo(e.target.value)}
                  className="w-full bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-xl px-3 py-2 text-rose-900 dark:text-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Responsável pelo Lançamento
              </label>
              <input
                type="text"
                required
                value={responsavelNome}
                onChange={(e) => setResponsavelNome(e.target.value)}
                placeholder="Nome do analista"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>

            <div>
              <label className="block text-[#101828] dark:text-slate-300 font-bold mb-1">
                Observações
              </label>
              <input
                type="text"
                placeholder="Informações adicionais..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-[#DDE3EA] dark:border-slate-800 rounded-xl px-3 py-2 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FB6F08]"
              />
            </div>
          </div>

          {/* Audit History Timeline */}
          {initialNF && initialNF.historico && initialNF.historico.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-[#DDE3EA] dark:border-slate-800 rounded-2xl p-3.5 space-y-2">
              <span className="font-bold text-[#101828] dark:text-slate-200 flex items-center gap-1.5 text-xs">
                <History className="w-4 h-4 text-blue-600 dark:text-blue-500" />
                Histórico de Modificações e Auditoria Fiscal
              </span>

              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {initialNF.historico.map((h) => (
                  <div key={h.id} className="text-[11px] bg-white dark:bg-slate-900 p-2 rounded-xl border border-[#DDE3EA] dark:border-slate-800">
                    <div className="flex items-center justify-between text-[#526175] dark:text-slate-400 mb-0.5">
                      <span className="font-bold text-blue-600 dark:text-blue-300">{h.usuarioNome}</span>
                      <span className="text-[10px]">{h.dataHora}</span>
                    </div>
                    <p className="text-[#101828] dark:text-slate-200 font-medium">{h.acao}: {h.detalhes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-[#DDE3EA] dark:border-slate-800">
            {initialNF && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Deseja remover o registro de Nota Fiscal ${initialNF.numeroNF || 'previsto'}?`)) {
                    onDelete(initialNF.id);
                    onClose();
                  }
                }}
                className="text-rose-600 dark:text-rose-400 hover:text-rose-700 font-bold text-xs py-2 px-3 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
              >
                Excluir Lançamento
              </button>
            ) : <div />}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#526175] dark:text-slate-300 rounded-xl font-bold transition border border-[#DDE3EA] dark:border-slate-700"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-[#FB6F08] hover:bg-[#e05f00] text-white font-bold rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{isEditing ? 'Salvar Alterações' : 'Confirmar Lançamento'}</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
