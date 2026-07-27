import React, { useState } from 'react';
import { 
  ClienteTomador, 
  Contrato, 
  LinhaServicoContrato, 
  MovimentacaoMensal, 
  NotaFiscal,
  EmpresaEmissora
} from '../../types';
import { formatCurrency, formatCNPJ, formatDate, SERVICO_BADGE, STATUS_CONFIG, STATUS_INTEGRACAO_GCIN_CONFIG } from '../../utils/formatters';
import { 
  X, 
  Building2, 
  FileText, 
  Layers, 
  TrendingUp, 
  Clock, 
  Receipt, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Edit3, 
  Phone, 
  Mail, 
  MapPin, 
  User, 
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';

interface ClienteDetalhesModalProps {
  isOpen: boolean;
  onClose: () => void;
  cliente: ClienteTomador | null;
  contratos: Contrato[];
  linhasServico: LinhaServicoContrato[];
  movimentacoes: MovimentacaoMensal[];
  notasFiscais: NotaFiscal[];
  empresas: EmpresaEmissora[];
  onEditCliente: (c: ClienteTomador) => void;
  onAddContrato: (clienteId: string) => void;
  onEditContrato: (ct: Contrato) => void;
  onAddMovimentacao: (ct: Contrato) => void;
  onUpdateMovimentacaoStatus: (movId: string, newStatus: MovimentacaoMensal['status']) => void;
  onOpenNovaNFComContrato: (ct: Contrato) => void;
}

export const ClienteDetalhesModal: React.FC<ClienteDetalhesModalProps> = ({
  isOpen,
  onClose,
  cliente,
  contratos,
  linhasServico,
  movimentacoes,
  notasFiscais,
  empresas,
  onEditCliente,
  onAddContrato,
  onEditContrato,
  onAddMovimentacao,
  onUpdateMovimentacaoStatus,
  onOpenNovaNFComContrato,
}) => {
  const [activeTab, setActiveTab] = useState<
    'visao-geral' | 'contratos' | 'servicos' | 'movimentacoes' | 'historico' | 'emissoes'
  >('visao-geral');

  if (!isOpen || !cliente) return null;

  // Filter datasets for this specific client
  const clientContratos = contratos.filter((ct) => ct.clienteId === cliente.id);
  const clientContractIds = clientContratos.map((ct) => ct.id);
  
  const clientLinhas = linhasServico.filter((ls) => clientContractIds.includes(ls.contratoId));
  const clientMovimentacoes = movimentacoes.filter((m) => m.clienteId === cliente.id || clientContractIds.includes(m.contratoId));
  const clientNFs = notasFiscais.filter((n) => n.clienteId === cliente.id);

  // Financial metric calculations
  const totalValorMensal = clientContratos
    .filter((ct) => ct.situacao === 'ativo')
    .reduce((acc, ct) => acc + (ct.valorMensalPrevisto || 0), 0);

  const pendingMovsCount = clientMovimentacoes.filter((m) => m.status === 'pendente').length;

  // Check near expiry contracts (<= 60 days)
  const today = new Date();
  const nearExpiryContratos = clientContratos.filter((ct) => {
    if (!ct.dataFinal) return false;
    const expiry = new Date(ct.dataFinal);
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return diffDays <= 60 && ct.situacao === 'ativo';
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-5xl w-full p-6 shadow-2xl space-y-5 text-xs text-slate-100 max-h-[92vh] overflow-y-auto">
        
        {/* Top Header Card */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-blue-950 border border-blue-800/60 rounded-2xl text-blue-400 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black text-slate-100">{cliente.nome}</h2>
                {cliente.nomeFantasia && cliente.nomeFantasia !== cliente.nome && (
                  <span className="text-xs font-semibold text-slate-400">({cliente.nomeFantasia})</span>
                )}
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-blue-950 text-blue-300 border border-blue-800/50">
                  {cliente.codigoGCin || 'GCIN-N/A'}
                </span>
                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                  cliente.situacao === 'ativo' 
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800/50' 
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {cliente.situacao === 'ativo' ? 'Ativo' : 'Inativo'}
                </span>
              </div>

              <div className="text-xs text-slate-400 flex items-center gap-4 mt-1.5 flex-wrap">
                <span className="font-mono text-slate-300">CNPJ: {formatCNPJ(cliente.cnpj)}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {cliente.municipio}/{cliente.uf}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-300">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {cliente.emailFinanceiro || 'Não informado'}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditCliente(cliente)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold px-3.5 py-2 rounded-xl transition"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-400" />
              <span>Editar Cliente</span>
            </button>
            <button
              onClick={() => onAddContrato(cliente.id)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-xl shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Contrato</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Abas */}
        <div className="flex border-b border-slate-800 overflow-x-auto gap-1 pb-1">
          {[
            { id: 'visao-geral', label: 'Visão Geral', icon: Building2 },
            { id: 'contratos', label: `Contratos (${clientContratos.length})`, icon: FileText },
            { id: 'servicos', label: `Serviços (${clientLinhas.length})`, icon: Layers },
            { id: 'movimentacoes', label: `Movimentações (${clientMovimentacoes.length})`, icon: TrendingUp },
            { id: 'historico', label: 'Histórico', icon: Clock },
            { id: 'emissoes', label: `Emissões (${clientNFs.length})`, icon: Receipt },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Visão Geral */}
        {activeTab === 'visao-geral' && (
          <div className="space-y-4">
            
            {/* Alert Banners */}
            {cliente.temDivergenciaCadastral && (
              <div className="p-3.5 bg-amber-950/60 border border-amber-800/80 rounded-2xl text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-amber-300">Divergência Cadastral Identificada</h4>
                  <p className="text-[11px] text-amber-200/80 mt-0.5">
                    Este cliente possui inconsistências de dados cadastrais (ex: Inscrição Municipal ou Endereço Fiscal) em relação às bases de faturamento ou GCin.
                  </p>
                </div>
              </div>
            )}

            {nearExpiryContratos.length > 0 && (
              <div className="p-3.5 bg-rose-950/60 border border-rose-800/80 rounded-2xl text-rose-200 flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-rose-300">Alerta de Vencimento de Contrato</h4>
                  <p className="text-[11px] text-rose-200/80 mt-0.5">
                    Atenção: Este cliente possui {nearExpiryContratos.length} contrato(s) com vencimento próximo em até 60 dias. Inicie o processo de renovação ou aditivo.
                  </p>
                </div>
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Valor Mensal Ativo</span>
                <span className="text-lg font-black text-emerald-400 mt-1 block">{formatCurrency(totalValorMensal)}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Contratos Ativos</span>
                <span className="text-lg font-black text-slate-100 mt-1 block">{clientContratos.filter(c => c.situacao === 'ativo').length} de {clientContratos.length}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Linhas de Serviço</span>
                <span className="text-lg font-black text-blue-400 mt-1 block">{clientLinhas.length} linhas</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Aditivos Pendentes</span>
                <span className={`text-lg font-black mt-1 block ${pendingMovsCount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                  {pendingMovsCount} pendentes
                </span>
              </div>
            </div>

            {/* Ficha Cadastral Completa */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wide border-b border-slate-800/80 pb-2">
                Ficha Cadastral do Cliente Tomador
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Razão Social</span>
                  <span className="font-semibold text-slate-100">{cliente.nome}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Nome Fantasia</span>
                  <span className="text-slate-200">{cliente.nomeFantasia || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">CNPJ</span>
                  <span className="font-mono text-slate-200">{formatCNPJ(cliente.cnpj)}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Código Externo GCin</span>
                  <span className="font-mono text-blue-400 font-semibold">{cliente.codigoGCin || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Município e UF</span>
                  <span className="text-slate-200">{cliente.municipio} / {cliente.uf}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Endereço Fiscal</span>
                  <span className="text-slate-200">{cliente.endereco || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">E-mail Financeiro</span>
                  <span className="text-slate-200">{cliente.emailFinanceiro || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Responsável Financeiro</span>
                  <span className="text-slate-200">{cliente.responsavelFinanceiro || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold">Telefone de Contato</span>
                  <span className="text-slate-200">{cliente.telefone || '-'}</span>
                </div>
              </div>

              {cliente.observacoes && (
                <div className="pt-3 border-t border-slate-800/80">
                  <span className="text-slate-400 text-[10px] block uppercase font-semibold mb-1">Observações Internas</span>
                  <p className="text-slate-300 bg-slate-900 p-3 rounded-xl border border-slate-800 italic text-xs">
                    "{cliente.observacoes}"
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Contratos */}
        {activeTab === 'contratos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-200 text-xs">Contratos Cadastrados</h3>
              <button
                onClick={() => onAddContrato(cliente.id)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-3 py-1.5 rounded-xl transition text-xs shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Contrato</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clientContratos.map((ct) => {
                const servicoBadge = SERVICO_BADGE[ct.tipoServico];
                return (
                  <div
                    key={ct.id}
                    className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-400 bg-blue-950 px-2.5 py-1 rounded-lg border border-blue-800/40">
                        {ct.codigoContrato}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${servicoBadge?.bg} ${servicoBadge?.text}`}>
                        {servicoBadge?.label}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block">Empresa Emissora</span>
                      <span className="font-semibold text-slate-200">{ct.empresaEmissoraNome}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-2 border-t border-slate-800/80">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Vigência</span>
                        <span>{formatDate(ct.dataInicial)} até {formatDate(ct.dataFinal)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Renovação / Reajuste</span>
                        <span>{ct.renovacao} ({ct.indiceReajuste})</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Resp. Comercial</span>
                        <span>{ct.responsavelComercial || '-'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Resp. Operacional</span>
                        <span>{ct.responsavelOperacional || '-'}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">Valor Mensal</span>
                        <span className="text-sm font-extrabold text-emerald-400">{formatCurrency(ct.valorMensalPrevisto)}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditContrato(ct)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold transition"
                        >
                          Editar Parâmetros
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Serviços */}
        {activeTab === 'servicos' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-200 text-xs">Linhas de Serviço de Todos os Contratos</h3>
            
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="p-3">Contrato</th>
                    <th className="p-3">Serviço / Descrição</th>
                    <th className="p-3">Qtd / Unid</th>
                    <th className="p-3">Valor Unit.</th>
                    <th className="p-3">Valor Mensal</th>
                    <th className="p-3">Retenções Indicadas</th>
                    <th className="p-3">Centro Custo</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {clientLinhas.map((ls) => {
                    const ct = clientContratos.find((c) => c.id === ls.contratoId);
                    const retKeys = Object.entries(ls.retencoesIndicacao || {})
                      .filter(([_, v]) => v)
                      .map(([k]) => k.toUpperCase());

                    return (
                      <tr key={ls.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3 font-mono font-bold text-blue-400">{ct?.codigoContrato || 'N/A'}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-200">{ls.tipoServico.toUpperCase()}</div>
                          <div className="text-[11px] text-slate-400">{ls.descricao}</div>
                        </td>
                        <td className="p-3 text-slate-300">{ls.quantidade} {ls.unidade}</td>
                        <td className="p-3 font-mono text-slate-300">{formatCurrency(ls.valorUnitario)}</td>
                        <td className="p-3 font-bold text-emerald-400">{formatCurrency(ls.valorMensal)}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {retKeys.length > 0 ? (
                              retKeys.map((r) => (
                                <span key={r} className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-slate-800 text-slate-300 border border-slate-700">
                                  {r}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-500 text-[10px]">Nenhuma</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 font-mono text-slate-400">{ls.centroCusto || '-'}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            ls.situacao === 'ativa' ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {ls.situacao === 'ativa' ? 'Ativa' : 'Inativa'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Movimentações */}
        {activeTab === 'movimentacoes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-200 text-xs">Histórico de Movimentações Mensais (Origem GCin)</h3>
                <p className="text-[11px] text-slate-400">
                  Movimentações contratual e financeira sincronizadas do sistema GCin. Somente leitura.
                </p>
              </div>
              <span className="bg-emerald-950 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-800/60">
                Dados GCin
              </span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="p-3">Competência</th>
                    <th className="p-3">Tipo / Motivo</th>
                    <th className="p-3">Contrato / Linha</th>
                    <th className="p-3">Anterior &gt; Novo</th>
                    <th className="p-3">Caráter</th>
                    <th className="p-3">Origem</th>
                    <th className="p-3">Data GCin</th>
                    <th className="p-3">Última Sinc.</th>
                    <th className="p-3">Status Integração</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {clientMovimentacoes.map((m) => {
                    const isDecrease = m.valorAlteracao < 0;
                    const intBadge = STATUS_INTEGRACAO_GCIN_CONFIG[m.statusIntegracao || 'Sincronizado'];

                    return (
                      <tr key={m.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3 font-mono font-bold text-blue-400 whitespace-nowrap">{m.competenciaEfeito}</td>
                        <td className="p-3">
                          <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                            isDecrease ? 'bg-rose-950 text-rose-300 border border-rose-800/40' : 'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                          }`}>
                            {m.tipoMovimentacao}
                          </span>
                          <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">{m.motivo}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">Ref: {m.documentoReferencia}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-mono text-slate-200 font-bold">{m.codigoContrato}</div>
                          <div className="text-[10px] text-slate-400">{m.linhaServicoDescricao}</div>
                        </td>
                        <td className="p-3 font-mono whitespace-nowrap">
                          <div className="text-slate-400 text-[10px]">{formatCurrency(m.valorAnterior)}</div>
                          <div className={`font-bold ${isDecrease ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {formatCurrency(m.novoValor)} ({isDecrease ? '' : '+'}{formatCurrency(m.valorAlteracao)})
                          </div>
                        </td>
                        <td className="p-3 text-slate-300 whitespace-nowrap">{m.carater}</td>
                        <td className="p-3 font-mono text-[10px] text-emerald-400 font-bold whitespace-nowrap">{m.origem || 'GCin'}</td>
                        <td className="p-3 font-mono text-[10px] text-slate-300 whitespace-nowrap">{m.dataRegistradaGCin || m.dataRegistro || '-'}</td>
                        <td className="p-3 font-mono text-[10px] text-slate-400 whitespace-nowrap">{m.dataUltimaSincronizacao || '23/07/2026 08:30'}</td>
                        <td className="p-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${intBadge?.badgeBg} ${intBadge?.badgeText} ${intBadge?.borderColor}`}>
                            {intBadge?.label || m.statusIntegracao}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Histórico */}
        {activeTab === 'historico' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-200 text-xs">Trilha de Auditoria e Histórico de Alterações</h3>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
              {(cliente.historico && cliente.historico.length > 0) ? (
                cliente.historico.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl flex items-start justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200">{item.acao}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{item.dataHora}</span>
                      </div>
                      <p className="text-slate-300 text-[11px] mt-1">{item.detalhes}</p>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-800 text-slate-300 rounded-md shrink-0">
                      {item.usuarioNome}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs">
                  Sem histórico registrado para este cliente.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Emissões Relacionadas */}
        {activeTab === 'emissoes' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-200 text-xs">Notas Fiscais Emitidas e Previstas</h3>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="p-3">NF / Comp</th>
                    <th className="p-3">Empresa Emissora</th>
                    <th className="p-3">Serviço</th>
                    <th className="p-3">Valor Previsto</th>
                    <th className="p-3">Valor Bruto</th>
                    <th className="p-3">Valor Líquido</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {clientNFs.map((nf) => {
                    const statusCfg = STATUS_CONFIG[nf.status];
                    return (
                      <tr key={nf.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3">
                          <div className="font-mono font-bold text-blue-400">
                            {nf.numeroNF ? `NF ${nf.numeroNF}` : 'Aguardando'}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">{nf.competencia}</div>
                        </td>
                        <td className="p-3 text-slate-300">{nf.empresaEmissoraNome}</td>
                        <td className="p-3 text-slate-300 capitalize">{nf.tipoServico}</td>
                        <td className="p-3 font-mono text-slate-300">{formatCurrency(nf.valorPrevisto)}</td>
                        <td className="p-3 font-mono text-slate-200 font-bold">{formatCurrency(nf.valorBruto)}</td>
                        <td className="p-3 font-mono text-emerald-400 font-bold">{formatCurrency(nf.valorLiquido)}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${statusCfg?.badgeBg} ${statusCfg?.badgeText}`}>
                            {statusCfg?.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
