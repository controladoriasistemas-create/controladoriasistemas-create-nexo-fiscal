import React, { useState, useEffect } from 'react';
import { 
  Contrato, 
  ClienteTomador, 
  EmpresaEmissora, 
  LinhaServicoContrato, 
  TipoServico, 
  Municipio,
  RenovacaoTipo,
  IndiceReajuste,
  OrigemDado,
  SituacaoContrato
} from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { X, FileText, Plus, Trash2, CheckCircle2, AlertCircle, Layers } from 'lucide-react';

interface ContratoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (contrato: Contrato, linhas: LinhaServicoContrato[]) => void;
  contratoEditing?: Contrato | null;
  clientePreselectedId?: string;
  clientes: ClienteTomador[];
  empresas: EmpresaEmissora[];
  existingLinhasServico: LinhaServicoContrato[];
}

export const ContratoModal: React.FC<ContratoModalProps> = ({
  isOpen,
  onClose,
  onSave,
  contratoEditing,
  clientePreselectedId,
  clientes,
  empresas,
  existingLinhasServico,
}) => {
  const [clienteId, setClienteId] = useState('');
  const [empresaEmissoraId, setEmpresaEmissoraId] = useState('');
  const [codigoContrato, setCodigoContrato] = useState('');
  const [dataInicial, setDataInicial] = useState('2026-01-01');
  const [dataFinal, setDataFinal] = useState('2026-12-31');
  const [renovacao, setRenovacao] = useState<RenovacaoTipo>('Automática');
  const [indiceReajuste, setIndiceReajuste] = useState<IndiceReajuste>('IPCA');
  const [dataBaseReajuste, setDataBaseReajuste] = useState('Janeiro');
  const [responsavelComercial, setResponsavelComercial] = useState('');
  const [responsavelOperacional, setResponsavelOperacional] = useState('');
  const [situacao, setSituacao] = useState<SituacaoContrato>('ativo');
  const [origem, setOrigem] = useState<OrigemDado>('Cadastro manual');
  const [observacoes, setObservacoes] = useState('');
  const [diaVencimento, setDiaVencimento] = useState(10);
  const [municipioEmissor, setMunicipioEmissor] = useState<Municipio>('Vitória');
  const [tipoServico, setTipoServico] = useState<TipoServico>('mão de obra');

  // Service Lines state for this contract
  const [linhasServico, setLinhasServico] = useState<LinhaServicoContrato[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (contratoEditing) {
      setClienteId(contratoEditing.clienteId || '');
      setEmpresaEmissoraId(contratoEditing.empresaEmissoraId || empresas[0]?.id || '');
      setCodigoContrato(contratoEditing.codigoContrato || '');
      setDataInicial(contratoEditing.dataInicial || '2026-01-01');
      setDataFinal(contratoEditing.dataFinal || '2026-12-31');
      setRenovacao(contratoEditing.renovacao || 'Automática');
      setIndiceReajuste(contratoEditing.indiceReajuste || 'IPCA');
      setDataBaseReajuste(contratoEditing.dataBaseReajuste || 'Janeiro');
      setResponsavelComercial(contratoEditing.responsavelComercial || '');
      setResponsavelOperacional(contratoEditing.responsavelOperacional || '');
      setSituacao(contratoEditing.situacao || 'ativo');
      setOrigem(contratoEditing.origem || 'Cadastro manual');
      setObservacoes(contratoEditing.observacoes || '');
      setDiaVencimento(contratoEditing.diaVencimento || 10);
      setMunicipioEmissor(contratoEditing.municipioEmissor || 'Vitória');
      setTipoServico(contratoEditing.tipoServico || 'mão de obra');

      // Load contract's service lines
      const contractLines = existingLinhasServico.filter((ls) => ls.contratoId === contratoEditing.id);
      if (contractLines.length > 0) {
        setLinhasServico(contractLines);
      } else {
        // Create 1 default line if none exist
        setLinhasServico([
          {
            id: `ls-${Date.now()}-1`,
            contratoId: contratoEditing.id,
            tipoServico: contratoEditing.tipoServico || 'mão de obra',
            descricao: 'Serviço Contratual Padrão',
            unidade: 'Mês',
            quantidade: 1,
            valorUnitario: contratoEditing.valorMensalPrevisto || 0,
            valorMensal: contratoEditing.valorMensalPrevisto || 0,
            municipioEmissor: contratoEditing.municipioEmissor || 'Vitória',
            codigoServicoMunicipal: '17.05',
            itemListaServicos: 'Item 17.05',
            retencoesIndicacao: { iss: true, inss: true, irrf: true, pis: true, cofins: true, csll: true },
            centroCusto: 'CC-101',
            situacao: 'ativa',
          },
        ]);
      }
    } else {
      const targetCliente = clientes.find((c) => c.id === clientePreselectedId) || clientes[0];
      setClienteId(targetCliente?.id || '');
      setEmpresaEmissoraId(empresas[0]?.id || '');
      setCodigoContrato(`CTR-2026/${Math.floor(100 + Math.random() * 900)}`);
      setDataInicial('2026-01-01');
      setDataFinal('2026-12-31');
      setRenovacao('Automática');
      setIndiceReajuste('IPCA');
      setDataBaseReajuste('Janeiro');
      setResponsavelComercial('Guilherme Castro');
      setResponsavelOperacional('Marcos Vinicius');
      setSituacao('ativo');
      setOrigem('Cadastro manual');
      setObservacoes('');
      setDiaVencimento(10);
      setMunicipioEmissor('Vitória');
      setTipoServico(targetCliente?.tipoServicoPadrao || 'mão de obra');

      // Initial default service line
      setLinhasServico([
        {
          id: `ls-temp-${Date.now()}`,
          contratoId: '',
          tipoServico: targetCliente?.tipoServicoPadrao || 'mão de obra',
          descricao: 'Prestação de Serviços Especializados',
          unidade: 'Mês',
          quantidade: 1,
          valorUnitario: 50000,
          valorMensal: 50000,
          municipioEmissor: 'Vitória',
          codigoServicoMunicipal: '11.02',
          itemListaServicos: 'Item 11.02',
          retencoesIndicacao: { iss: true, inss: true, irrf: true, pis: true, cofins: true, csll: true },
          centroCusto: 'CC-GEN-01',
          situacao: 'ativa',
        },
      ]);
    }
    setErrorMsg('');
  }, [contratoEditing, clientePreselectedId, isOpen]);

  if (!isOpen) return null;

  // Calculate sum of active service lines
  const valorTotalCalculado = linhasServico
    .filter((ls) => ls.situacao === 'ativa')
    .reduce((acc, ls) => acc + (ls.valorMensal || 0), 0);

  const handleAddLinha = () => {
    const newLinha: LinhaServicoContrato = {
      id: `ls-new-${Date.now()}`,
      contratoId: contratoEditing?.id || '',
      tipoServico: tipoServico || 'mão de obra',
      descricao: 'Nova Linha de Serviço',
      unidade: 'Mês',
      quantidade: 1,
      valorUnitario: 10000,
      valorMensal: 10000,
      municipioEmissor,
      codigoServicoMunicipal: '17.05',
      itemListaServicos: 'Item 17.05',
      retencoesIndicacao: { iss: true, inss: false, irrf: true, pis: false, cofins: false, csll: false },
      centroCusto: 'CC-NOVO',
      situacao: 'ativa',
    };
    setLinhasServico([...linhasServico, newLinha]);
  };

  const handleUpdateLinha = (index: number, field: keyof LinhaServicoContrato, val: any) => {
    const updated = [...linhasServico];
    const item = { ...updated[index], [field]: val };

    if (field === 'quantidade' || field === 'valorUnitario') {
      const qtd = field === 'quantidade' ? Number(val) || 0 : item.quantidade;
      const vUnit = field === 'valorUnitario' ? Number(val) || 0 : item.valorUnitario;
      item.valorMensal = Math.round(qtd * vUnit * 100) / 100;
    }

    updated[index] = item;
    setLinhasServico(updated);
  };

  const handleToggleRetencao = (index: number, retKey: keyof LinhaServicoContrato['retencoesIndicacao']) => {
    const updated = [...linhasServico];
    const currentRet = updated[index].retencoesIndicacao;
    updated[index].retencoesIndicacao = {
      ...currentRet,
      [retKey]: !currentRet[retKey],
    };
    setLinhasServico(updated);
  };

  const handleRemoveLinha = (index: number) => {
    if (linhasServico.length <= 1) {
      setErrorMsg('O contrato deve possuir ao menos uma linha de serviço.');
      return;
    }
    const updated = linhasServico.filter((_, i) => i !== index);
    setLinhasServico(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!codigoContrato.trim()) {
      setErrorMsg('Informe o código ou número do contrato.');
      return;
    }

    if (!clienteId) {
      setErrorMsg('Selecione um cliente tomador.');
      return;
    }

    if (!empresaEmissoraId) {
      setErrorMsg('Selecione uma empresa emissora.');
      return;
    }

    const selectedCliente = clientes.find((c) => c.id === clienteId);
    const selectedEmpresa = empresas.find((e) => e.id === empresaEmissoraId);

    const contractId = contratoEditing?.id || `ct-${Date.now()}`;

    // Finalize service lines with assigned contractId
    const finalizedLinhas = linhasServico.map((ls) => ({
      ...ls,
      contratoId: contractId,
    }));

    const novoContrato: Contrato = {
      id: contractId,
      codigoContrato: codigoContrato.trim(),
      clienteId,
      clienteNome: selectedCliente?.nome || '',
      empresaEmissoraId,
      empresaEmissoraNome: selectedEmpresa?.nome || '',
      tipoServico: linhasServico[0]?.tipoServico || tipoServico,
      valorMensalPrevisto: valorTotalCalculado,
      diaVencimento: Number(diaVencimento) || 10,
      municipioEmissor,
      dataInicial,
      dataFinal,
      renovacao,
      indiceReajuste,
      dataBaseReajuste,
      responsavelComercial: responsavelComercial.trim(),
      responsavelOperacional: responsavelOperacional.trim(),
      situacao,
      origem,
      observacoes: observacoes.trim(),
      ativo: situacao === 'ativo',
    };

    onSave(novoContrato, finalizedLinhas);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-5 text-xs text-slate-100 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-950/80 border border-blue-800/60 rounded-xl text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-100">
                {contratoEditing ? `Editar Contrato (${contratoEditing.codigoContrato})` : 'Novo Contrato de Serviço'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Parâmetros gerais do contrato e especificação das linhas de serviço com retenções indicativas.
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

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Dados Principais do Contrato */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                <span>1. Parâmetros Gerais do Contrato</span>
              </h4>
              {origem === 'GCin' && (
                <span className="bg-emerald-950 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-800/60">
                  Origem GCin (Protegido)
                </span>
              )}
            </div>

            {origem === 'GCin' && (
              <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/50 rounded-xl text-emerald-200 text-[11px] flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Valores de Origem GCin:</strong> Os valores contratuais e financeiros são gerenciados pelo GCin e protegidos contra edição manual direta.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Cliente */}
              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">
                  Cliente Tomador <span className="text-rose-400">*</span>
                </label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o Cliente...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome} ({c.cnpj})
                    </option>
                  ))}
                </select>
              </div>

              {/* Empresa Emissora */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Empresa Emissora <span className="text-rose-400">*</span>
                </label>
                <select
                  value={empresaEmissoraId}
                  onChange={(e) => setEmpresaEmissoraId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {empresas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.sigla}
                    </option>
                  ))}
                </select>
              </div>

              {/* Número/Código Contrato */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Número / Código do Contrato <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: CTR-2026/012"
                  value={codigoContrato}
                  onChange={(e) => setCodigoContrato(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Data Inicial */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Data Inicial da Vigência
                </label>
                <input
                  type="date"
                  value={dataInicial}
                  onChange={(e) => setDataInicial(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Data Final */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Data Final da Vigência
                </label>
                <input
                  type="date"
                  value={dataFinal}
                  onChange={(e) => setDataFinal(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Renovação */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Tipo de Renovação
                </label>
                <select
                  value={renovacao}
                  onChange={(e) => setRenovacao(e.target.value as RenovacaoTipo)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Automática">Automática</option>
                  <option value="Manual">Manual</option>
                  <option value="Não renovar">Não renovar</option>
                </select>
              </div>

              {/* Índice de Reajuste */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Índice de Reajuste
                </label>
                <select
                  value={indiceReajuste}
                  onChange={(e) => setIndiceReajuste(e.target.value as IndiceReajuste)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="IPCA">IPCA</option>
                  <option value="IGP-M">IGP-M</option>
                  <option value="INPC">INPC</option>
                  <option value="Fixo">Fixo</option>
                </select>
              </div>

              {/* Data-base de Reajuste */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Data-base Reajuste
                </label>
                <input
                  type="text"
                  placeholder="Ex: Janeiro, Julho"
                  value={dataBaseReajuste}
                  onChange={(e) => setDataBaseReajuste(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Responsável Comercial */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Responsável Comercial
                </label>
                <input
                  type="text"
                  placeholder="Nome do executivo comercial"
                  value={responsavelComercial}
                  onChange={(e) => setResponsavelComercial(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Responsável Operacional */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Responsável Operacional
                </label>
                <input
                  type="text"
                  placeholder="Nome do supervisor de operações"
                  value={responsavelOperacional}
                  onChange={(e) => setResponsavelOperacional(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Situação */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Situação do Contrato
                </label>
                <select
                  value={situacao}
                  onChange={(e) => setSituacao(e.target.value as SituacaoContrato)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                  <option value="encerrado">Encerrado</option>
                  <option value="suspenso">Suspenso</option>
                </select>
              </div>

              {/* Origem dos Dados */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Origem dos Dados
                </label>
                <select
                  value={origem}
                  onChange={(e) => setOrigem(e.target.value as OrigemDado)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="GCin">GCin</option>
                  <option value="Planilha">Planilha</option>
                  <option value="Cadastro manual">Cadastro manual</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              {/* Município Emissor */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Município Emissor Padronizado
                </label>
                <select
                  value={municipioEmissor}
                  onChange={(e) => setMunicipioEmissor(e.target.value as Municipio)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Vitória">Vitória</option>
                  <option value="Vila Velha">Vila Velha</option>
                </select>
              </div>

              {/* Dia de Vencimento */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Dia de Vencimento Mensal
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={diaVencimento}
                  onChange={(e) => setDiaVencimento(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Linhas de Serviço */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-200 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                  <Layers className="w-4 h-4 text-blue-400" />
                  <span>2. Linhas de Serviço do Contrato</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Cadastre uma ou mais linhas de serviço. O valor total do contrato será a soma das linhas ativas.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddLinha}
                className="flex items-center gap-1 bg-blue-900/60 hover:bg-blue-800/80 border border-blue-700/60 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-xl transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Linha</span>
              </button>
            </div>

            {/* Linhas Table / Cards */}
            <div className="space-y-3">
              {linhasServico.map((linha, index) => (
                <div
                  key={linha.id || index}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                    <span className="font-bold text-blue-400">
                      Linha de Serviço #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLinha(index)}
                      className="text-slate-500 hover:text-rose-400 p-1 rounded transition"
                      title="Remover linha"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    {/* Tipo de serviço */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Tipo</label>
                      <select
                        value={linha.tipoServico}
                        onChange={(e) => handleUpdateLinha(index, 'tipoServico', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      >
                        <option value="mão de obra">Mão de obra</option>
                        <option value="vigilância">Vigilância</option>
                        <option value="CFTV">CFTV</option>
                        <option value="portaria">Portaria</option>
                        <option value="administração">Administração</option>
                        <option value="limpeza">Limpeza</option>
                        <option value="conservação">Conservação</option>
                        <option value="consultoria">Consultoria</option>
                        <option value="outros">Outros</option>
                      </select>
                    </div>

                    {/* Descrição */}
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Descrição</label>
                      <input
                        type="text"
                        value={linha.descricao}
                        onChange={(e) => handleUpdateLinha(index, 'descricao', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      />
                    </div>

                    {/* Situação */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Status da Linha</label>
                      <select
                        value={linha.situacao}
                        onChange={(e) => handleUpdateLinha(index, 'situacao', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      >
                        <option value="ativa">Ativa</option>
                        <option value="inativa">Inativa</option>
                      </select>
                    </div>

                    {/* Unidade */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Unid</label>
                      <select
                        value={linha.unidade}
                        onChange={(e) => handleUpdateLinha(index, 'unidade', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      >
                        <option value="Mês">Mês</option>
                        <option value="Hora">Hora</option>
                        <option value="Posto">Posto</option>
                        <option value="Unid">Unid</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>

                    {/* Qtd */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Quantidade</label>
                      <input
                        type="number"
                        min={1}
                        value={linha.quantidade}
                        onChange={(e) => handleUpdateLinha(index, 'quantidade', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      />
                    </div>

                    {/* Valor Unitario */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Valor Unitário (R$)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={linha.valorUnitario}
                        onChange={(e) => handleUpdateLinha(index, 'valorUnitario', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      />
                    </div>

                    {/* Valor Mensal */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Valor Mensal (Total)</label>
                      <div className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 font-extrabold text-emerald-400 text-xs">
                        {formatCurrency(linha.valorMensal)}
                      </div>
                    </div>

                    {/* Município Emissor */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Município Emissão</label>
                      <select
                        value={linha.municipioEmissor}
                        onChange={(e) => handleUpdateLinha(index, 'municipioEmissor', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      >
                        <option value="Vitória">Vitória</option>
                        <option value="Vila Velha">Vila Velha</option>
                      </select>
                    </div>

                    {/* Cód Serv Municipal */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Cód. Serviço Municipal</label>
                      <input
                        type="text"
                        placeholder="Ex: 11.02"
                        value={linha.codigoServicoMunicipal}
                        onChange={(e) => handleUpdateLinha(index, 'codigoServicoMunicipal', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200 font-mono"
                      />
                    </div>

                    {/* Item Lista Servicos */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Item da Lista de Serviços</label>
                      <input
                        type="text"
                        placeholder="Ex: Item 11.02"
                        value={linha.itemListaServicos}
                        onChange={(e) => handleUpdateLinha(index, 'itemListaServicos', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200"
                      />
                    </div>

                    {/* Centro de custo */}
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Centro de Custo</label>
                      <input
                        type="text"
                        placeholder="Ex: CC-101"
                        value={linha.centroCusto}
                        onChange={(e) => handleUpdateLinha(index, 'centroCusto', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  {/* Retenções Aplicáveis Checkboxes (Indicação Cadastral) */}
                  <div className="pt-2 border-t border-slate-800/60">
                    <span className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Retenções Aplicáveis (Indicação Cadastral):
                    </span>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
                      {(['iss', 'inss', 'irrf', 'pis', 'cofins', 'csll'] as const).map((r) => (
                        <label key={r} className="inline-flex items-center gap-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={!!linha.retencoesIndicacao?.[r]}
                            onChange={() => handleToggleRetencao(index, r)}
                            className="rounded border-slate-700 bg-slate-950 text-blue-500 focus:ring-blue-500"
                          />
                          <span className="uppercase font-semibold text-[10px]">{r}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                </div>
              ))}
            </div>

            {/* Total contratual do contrato */}
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-3">
              <span className="font-bold text-slate-200 text-xs">
                Valor Total Mensal Contratado (Soma das Linhas Ativas):
              </span>
              <span className="text-base font-extrabold text-emerald-400">
                {formatCurrency(valorTotalCalculado)}
              </span>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Observações Gerais do Contrato
            </label>
            <textarea
              rows={2}
              placeholder="Termos específicos, regras de reajuste ou observações financeiras..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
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
              <span>Salvar Contrato</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
