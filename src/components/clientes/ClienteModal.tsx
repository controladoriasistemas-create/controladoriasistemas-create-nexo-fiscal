import React, { useState, useEffect } from 'react';
import { ClienteTomador, TipoServico } from '../../types';
import { cleanCNPJ, maskCNPJ } from '../../utils/formatters';
import { X, Building2, AlertCircle, CheckCircle2 } from 'lucide-react';

const maskDocumentoFiscal = (value: string) => {
  const digits = cleanCNPJ(value).slice(0, 14);
  if (digits.length <= 11) {
    return digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return maskCNPJ(digits);
};

interface ClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (clienteData: Omit<ClienteTomador, 'id'> | ClienteTomador) => void;
  clienteEditing?: ClienteTomador | null;
  existingClientes: ClienteTomador[];
}

export const ClienteModal: React.FC<ClienteModalProps> = ({
  isOpen,
  onClose,
  onSave,
  clienteEditing,
  existingClientes,
}) => {
  const [nome, setNome] = useState('');
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [modalidadeFaturamento, setModalidadeFaturamento] = useState<ClienteTomador['modalidadeFaturamento']>('pendente');
  const [codigoGCin, setCodigoGCin] = useState('');
  const [endereco, setEndereco] = useState('');
  const [municipio, setMunicipio] = useState('Vitória');
  const [uf, setUf] = useState('ES');
  const [emailFinanceiro, setEmailFinanceiro] = useState('');
  const [responsavelFinanceiro, setResponsavelFinanceiro] = useState('');
  const [telefone, setTelefone] = useState('');
  const [tipoServicoPadrao, setTipoServicoPadrao] = useState<TipoServico>('mão de obra');
  const [situacao, setSituacao] = useState<'ativo' | 'inativo'>('ativo');
  const [observacoes, setObservacoes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (clienteEditing) {
      setNome(clienteEditing.nome || '');
      setNomeFantasia(clienteEditing.nomeFantasia || '');
      setCnpj(maskDocumentoFiscal(clienteEditing.documentoFiscal || clienteEditing.cnpj || ''));
      setModalidadeFaturamento(clienteEditing.modalidadeFaturamento || 'pendente');
      setCodigoGCin(clienteEditing.codigoGCin || '');
      setEndereco(clienteEditing.endereco || '');
      setMunicipio(clienteEditing.municipio || 'Vitória');
      setUf(clienteEditing.uf || 'ES');
      setEmailFinanceiro(clienteEditing.emailFinanceiro || '');
      setResponsavelFinanceiro(clienteEditing.responsavelFinanceiro || '');
      setTelefone(clienteEditing.telefone || '');
      setTipoServicoPadrao(clienteEditing.tipoServicoPadrao || 'mão de obra');
      setSituacao(clienteEditing.situacao || (clienteEditing.ativo ? 'ativo' : 'inativo'));
      setObservacoes(clienteEditing.observacoes || '');
    } else {
      setNome('');
      setNomeFantasia('');
      setCnpj('');
      setModalidadeFaturamento('pendente');
      setCodigoGCin('');
      setEndereco('');
      setMunicipio('Vitória');
      setUf('ES');
      setEmailFinanceiro('');
      setResponsavelFinanceiro('');
      setTelefone('');
      setTipoServicoPadrao('mão de obra');
      setSituacao('ativo');
      setObservacoes('');
    }
    setErrorMsg('');
  }, [clienteEditing, isOpen]);

  if (!isOpen) return null;

  const handleCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setCnpj(maskDocumentoFiscal(raw));
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!nome.trim()) {
      setErrorMsg('A Razão Social é obrigatória.');
      return;
    }

    const clean = cleanCNPJ(cnpj);
    if (modalidadeFaturamento === 'nfse' && ![11, 14].includes(clean.length)) {
      setErrorMsg('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).');
      return;
    }

    if (clean && ![11, 14].includes(clean.length)) {
      setErrorMsg('O documento fiscal deve ser um CPF (11 dígitos) ou CNPJ (14 dígitos).');
      return;
    }

    // Check duplicate CNPJ rule
    const duplicate = clean
      ? existingClientes.find(
          (c) => cleanCNPJ(c.cnpj) === clean && c.id !== clienteEditing?.id
        )
      : undefined;

    if (duplicate) {
      setErrorMsg(`Já existe um cliente cadastrado com este CNPJ (${duplicate.nome}). CNPJs duplicados não são permitidos.`);
      return;
    }

    const newClienteData = {
      ...(clienteEditing ? { id: clienteEditing.id } : {}),
      nome: nome.trim(),
      nomeFantasia: nomeFantasia.trim() || nome.trim(),
      cnpj: clean,
      documentoFiscal: clean || undefined,
      tipoDocumento: clean.length === 11 ? 'cpf' : clean.length === 14 ? 'cnpj' : undefined,
      modalidadeFaturamento,
      codigoGCin: codigoGCin.trim(),
      endereco: endereco.trim(),
      municipio,
      uf,
      emailFinanceiro: emailFinanceiro.trim(),
      responsavelFinanceiro: responsavelFinanceiro.trim(),
      telefone: telefone.trim(),
      tipoServicoPadrao,
      situacao,
      ativo: situacao === 'ativo',
      observacoes: observacoes.trim(),
      temDivergenciaCadastral: clienteEditing?.temDivergenciaCadastral || false,
    };

    onSave(newClienteData as any);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 text-xs text-slate-100 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-950/80 border border-blue-800/60 rounded-xl text-blue-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-100">
                {clienteEditing ? 'Editar Cliente Tomador' : 'Novo Cadastro de Cliente'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Cadastre a modalidade de faturamento e os dados financeiros do tomador.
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
            {/* Razão Social */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Razão Social <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Razão social do cliente"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Nome Fantasia */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Nome Fantasia
              </label>
              <input
                type="text"
                placeholder="Nome fantasia do cliente"
                value={nomeFantasia}
                onChange={(e) => setNomeFantasia(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Modalidade de faturamento */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Modalidade de faturamento <span className="text-rose-400">*</span>
              </label>
              <select
                value={modalidadeFaturamento}
                onChange={(e) => {
                  const modalidade = e.target.value as ClienteTomador['modalidadeFaturamento'];
                  setModalidadeFaturamento(modalidade);
                  setErrorMsg('');
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="nfse">NFS-e</option>
                <option value="recibo">Recibo</option>
                <option value="cortesia">Cortesia</option>
                <option value="extra">Extra</option>
                <option value="pendente">Pendente de classificação</option>
              </select>
            </div>

            {/* CPF/CNPJ */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                CPF/CNPJ {modalidadeFaturamento === 'nfse' && <span className="text-rose-400">*</span>}
              </label>
              <input
                type="text"
                required={modalidadeFaturamento === 'nfse'}
                placeholder="CPF ou CNPJ"
                value={cnpj}
                onChange={handleCnpjChange}
                maxLength={18}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            {/* Código Externo */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Código Externo (legado)
              </label>
              <input
                type="text"
                placeholder="Ex: cod-1001"
                value={codigoGCin}
                onChange={(e) => setCodigoGCin(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Situação */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Situação Cadastral
              </label>
              <select
                value={situacao}
                onChange={(e) => setSituacao(e.target.value as 'ativo' | 'inativo')}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
            </div>

            {/* Endereço */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Endereço Completo
              </label>
              <input
                type="text"
                placeholder="Ex: Av. Américo Buaiz, 200 - Enseada do Suá"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Município */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Município
              </label>
              <select
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Vitória">Vitória</option>
                <option value="Vila Velha">Vila Velha</option>
                <option value="Serra">Serra</option>
                <option value="Cariacica">Cariacica</option>
                <option value="Outro">Outro</option>
              </select>
            </div>

            {/* UF */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                UF
              </label>
              <input
                type="text"
                placeholder="ES"
                value={uf}
                onChange={(e) => setUf(e.target.value.toUpperCase())}
                maxLength={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* E-mail Financeiro */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                E-mail Financeiro / Fiscal
              </label>
              <input
                type="email"
                placeholder="exemplo@cliente.com.br"
                value={emailFinanceiro}
                onChange={(e) => setEmailFinanceiro(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Responsável Financeiro */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Responsável Financeiro
              </label>
              <input
                type="text"
                placeholder="Nome do contato no cliente"
                value={responsavelFinanceiro}
                onChange={(e) => setResponsavelFinanceiro(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Telefone */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Telefone
              </label>
              <input
                type="text"
                placeholder="(27) 3333-0000"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Tipo de Serviço Padrão */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Tipo de Serviço Padrão
              </label>
              <select
                value={tipoServicoPadrao}
                onChange={(e) => setTipoServicoPadrao(e.target.value as TipoServico)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="mão de obra">Mão de Obra</option>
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

            {/* Observações */}
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Observações do Cliente
              </label>
              <textarea
                rows={2}
                placeholder="Observações contratuais, peculiaridades fiscais ou termos especiais..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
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
              <span>Salvar Cliente</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
