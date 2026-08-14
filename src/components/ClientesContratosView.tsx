import React, { useState, useMemo } from 'react';
import { 
  ClienteTomador, 
  Contrato, 
  EmpresaEmissora, 
  NotaFiscal, 
  LinhaServicoContrato, 
  MovimentacaoMensal
} from '../types';
import { formatCurrency, formatCNPJ, formatDate, SERVICO_BADGE, STATUS_INTEGRACAO_GCIN_CONFIG } from '../utils/formatters';
import { 
  Users, 
  FileText, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  Filter, 
  RotateCcw, 
  Eye, 
  Edit3, 
  ShieldAlert,
  UserCheck,
  RefreshCw,
  Database,
  Lock,
  Layers,
  Building2
} from 'lucide-react';

import { ClienteModal } from './clientes/ClienteModal';
import { ContratoModal } from './clientes/ContratoModal';
import { ClienteDetalhesModal } from './clientes/ClienteDetalhesModal';

interface ClientesContratosViewProps {
  clientes: ClienteTomador[];
  contratos: Contrato[];
  empresas: EmpresaEmissora[];
  notasFiscais: NotaFiscal[];
  linhasServico: LinhaServicoContrato[];
  movimentacoes: MovimentacaoMensal[];
  onSaveCliente: (c: Omit<ClienteTomador, 'id'> | ClienteTomador) => void;
  onSaveContrato: (ct: Contrato, linhas: LinhaServicoContrato[]) => void;
  onSaveMovimentacao: (m: MovimentacaoMensal) => void;
  onUpdateMovimentacaoStatus: (movId: string, status: MovimentacaoMensal['status']) => void;
  onOpenNovaNFComContrato: (ct: Contrato) => void;
}

export const ClientesContratosView: React.FC<ClientesContratosViewProps> = ({
  clientes,
  contratos,
  empresas,
  linhasServico,
  movimentacoes,
  notasFiscais,
  onSaveCliente,
  onSaveContrato,
  onOpenNovaNFComContrato,
}) => {
  // Main Sub-Tab: 'clientes' | 'contratos' | 'movimentacoes'
  const [activeTabSub, setActiveTabSub] = useState<'clientes' | 'contratos' | 'movimentacoes'>('clientes');

  // Filter States
  const [empresaFiltro, setEmpresaFiltro] = useState<string>('todas');
  const [clienteFiltro, setClienteFiltro] = useState<string>('todos');
  const [cnpjFiltro, setCnpjFiltro] = useState<string>('');
  const [situacaoFiltro, setSituacaoFiltro] = useState<string>('todas');
  const [tipoServicoFiltro, setTipoServicoFiltro] = useState<string>('todos');
  const [municipioFiltro, setMunicipioFiltro] = useState<string>('todos');
  const [responsavelComercialFiltro, setResponsavelComercialFiltro] = useState<string>('');
  const [statusIntegracaoFiltro, setStatusIntegracaoFiltro] = useState<string>('todos');

  // Modals state
  const [isClienteModalOpen, setIsClienteModalOpen] = useState(false);
  const [clienteEditing, setClienteEditing] = useState<ClienteTomador | null>(null);

  const [isContratoModalOpen, setIsContratoModalOpen] = useState(false);
  const [contratoEditing, setContratoEditing] = useState<Contrato | null>(null);
  const [clientePreselectedForContract, setClientePreselectedForContract] = useState<string>('');

  const [selectedClienteForDetails, setSelectedClienteForDetails] = useState<ClienteTomador | null>(null);

  // Indicators calculations
  const clientesAtivosCount = useMemo(() => {
    return clientes.filter((c) => c.situacao === 'ativo').length;
  }, [clientes]);

  const contratosAtivosCount = useMemo(() => {
    return contratos.filter((c) => c.situacao === 'ativo').length;
  }, [contratos]);

  const valorMensalContratadoTotal = useMemo(() => {
    return contratos
      .filter((c) => c.situacao === 'ativo')
      .reduce((acc, c) => acc + (c.valorMensalPrevisto || 0), 0);
  }, [contratos]);

  // GCin Specific Indicators
  const movimentacoesImportadasCount = useMemo(() => {
    return movimentacoes.length;
  }, [movimentacoes]);

  const divergenciasIntegracaoCount = useMemo(() => {
    return movimentacoes.filter(
      (m) => m.statusIntegracao === 'Divergente' || m.statusIntegracao === 'Não localizado no GCin'
    ).length;
  }, [movimentacoes]);

  const ultimaSincronizacaoStr = useMemo(() => {
    if (movimentacoes.length > 0 && movimentacoes[0].dataUltimaSincronizacao) {
      return movimentacoes[0].dataUltimaSincronizacao;
    }
    return '23/07/2026 08:30';
  }, [movimentacoes]);

  // Reset Filters
  const handleClearFilters = () => {
    setEmpresaFiltro('todas');
    setClienteFiltro('todos');
    setCnpjFiltro('');
    setSituacaoFiltro('todas');
    setTipoServicoFiltro('todos');
    setMunicipioFiltro('todos');
    setResponsavelComercialFiltro('');
    setStatusIntegracaoFiltro('todos');
  };

  // Filtered Clientes for Table
  const filteredClientes = useMemo(() => {
    return clientes.filter((c) => {
      if (clienteFiltro !== 'todos' && c.id !== clienteFiltro) return false;
      if (cnpjFiltro.trim() && !c.cnpj.includes(cnpjFiltro.trim().replace(/\D/g, ''))) return false;
      if (situacaoFiltro !== 'todas' && c.situacao !== situacaoFiltro) return false;

      const cliContratos = contratos.filter((ct) => ct.clienteId === c.id);

      if (empresaFiltro !== 'todas') {
        const hasEmpresa = cliContratos.some((ct) => ct.empresaEmissoraId === empresaFiltro);
        if (!hasEmpresa) return false;
      }

      if (tipoServicoFiltro !== 'todos') {
        const hasServico = cliContratos.some((ct) => ct.tipoServico === tipoServicoFiltro) || c.tipoServicoPadrao === tipoServicoFiltro;
        if (!hasServico) return false;
      }

      if (municipioFiltro !== 'todos') {
        if (c.municipio !== municipioFiltro) {
          const hasMunicipio = cliContratos.some((ct) => ct.municipioEmissor === municipioFiltro);
          if (!hasMunicipio) return false;
        }
      }

      if (responsavelComercialFiltro.trim()) {
        const query = responsavelComercialFiltro.toLowerCase().trim();
        const hasResp = (c.responsavelComercial || '').toLowerCase().includes(query) ||
          cliContratos.some((ct) => (ct.responsavelComercial || '').toLowerCase().includes(query));
        if (!hasResp) return false;
      }

      return true;
    });
  }, [
    clientes,
    contratos,
    clienteFiltro,
    cnpjFiltro,
    situacaoFiltro,
    empresaFiltro,
    tipoServicoFiltro,
    municipioFiltro,
    responsavelComercialFiltro,
  ]);

  // Filtered Movimentacoes for GCin Tab
  const filteredMovimentacoes = useMemo(() => {
    return movimentacoes.filter((m) => {
      if (clienteFiltro !== 'todos' && m.clienteId !== clienteFiltro) return false;
      if (statusIntegracaoFiltro !== 'todos' && m.statusIntegracao !== statusIntegracaoFiltro) return false;
      return true;
    });
  }, [movimentacoes, clienteFiltro, statusIntegracaoFiltro]);

  const handleOpenNewCliente = () => {
    setClienteEditing(null);
    setIsClienteModalOpen(true);
  };

  const handleOpenEditCliente = (cli: ClienteTomador) => {
    setClienteEditing(cli);
    setIsClienteModalOpen(true);
  };

  const handleOpenNewContrato = (cliId?: string) => {
    setContratoEditing(null);
    setClientePreselectedForContract(cliId || '');
    setIsContratoModalOpen(true);
  };

  const handleOpenEditContrato = (ct: Contrato) => {
    setContratoEditing(ct);
    setIsContratoModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12 text-slate-900 dark:text-slate-100">
      
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800/60 rounded-2xl text-blue-600 dark:text-blue-400">
                <Users className="w-5 h-5" />
              </div>
              <span>Gestão de Clientes e Contratos Recorrentes</span>
            </h1>
            <span className="bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-1">
              <Database className="w-3 h-3 text-emerald-500" />
              Origem GCin
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Mapeamento de tomadores de serviço, parâmetros contratuais e movimentações mensais sincronizadas do GCin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleOpenNewCliente}
            className="flex items-center gap-1.5 bg-[#FB6F08] hover:bg-[#e05f00] text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Cliente Tomador</span>
          </button>
          
          <button
            onClick={() => handleOpenNewContrato()}
            className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition"
          >
            <Plus className="w-3.5 h-3.5 text-blue-500" />
            <span>Novo Contrato</span>
          </button>

          <button
            disabled
            className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900/60 text-slate-400 border border-slate-200 dark:border-slate-800 font-semibold text-xs px-3 py-2 rounded-xl opacity-75 cursor-not-allowed select-none"
            title="Sincronização com o sistema GCin (Integração Futura)"
          >
            <RefreshCw className="w-3 h-3 text-amber-500" />
            <span>Sincronizar GCin</span>
            <span className="bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-[9px] font-bold px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-800/60">
              Integração futura
            </span>
          </button>

          <button
            disabled
            className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900/60 text-slate-400 border border-slate-200 dark:border-slate-800 font-semibold text-xs px-3 py-2 rounded-xl opacity-75 cursor-not-allowed select-none"
            title="Função futura reservada para a Controladoria"
          >
            <ShieldAlert className="w-3 h-3 text-slate-400" />
            <span>Exceção Manual</span>
            <span className="bg-slate-200 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-[9px] font-bold px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-800">
              Futuro Controladoria
            </span>
          </button>
        </div>
      </div>

      {/* Indicadores Superiores */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        
        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Fonte de Dados</span>
            <Database className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 truncate">GCin (Oficial)</div>
          <p className="text-[10px] text-slate-400 truncate">Dados provenientes do GCin</p>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Última Sincronização</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono truncate">{ultimaSincronizacaoStr}</div>
          <p className="text-[10px] text-slate-400 truncate">Sincronização agendada</p>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Movim. Importadas</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">{movimentacoesImportadasCount}</div>
          <p className="text-[10px] text-slate-400 truncate">Movimentações do GCin</p>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Divergências GCin</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className={`text-xl font-black font-mono ${divergenciasIntegracaoCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'}`}>
            {divergenciasIntegracaoCount}
          </div>
          <p className="text-[10px] text-slate-400 truncate">Divergências de integração</p>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Clientes Ativos</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">{clientesAtivosCount}</div>
          <p className="text-[10px] text-slate-400 truncate">Tomadores cadastrados</p>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Contratos Ativos</span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">{contratosAtivosCount}</div>
          <p className="text-[10px] text-slate-400 truncate">Em execução contínua</p>
        </div>

        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-3.5 shadow-sm space-y-1 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Valor Mensal Contratado</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums truncate">{formatCurrency(valorMensalContratadoTotal)}</div>
          <p className="text-[10px] text-slate-400 truncate">Faturamento previsto/mês</p>
        </div>

      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Filter className="w-4 h-4 text-blue-500" />
            <span>Filtros de Pesquisa e Seleção</span>
          </div>
          <button
            onClick={handleClearFilters}
            className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar Filtros</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
          
          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Empresa Emissora</label>
            <select
              value={empresaFiltro}
              onChange={(e) => setEmpresaFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            >
              <option value="todas">Todas</option>
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>{e.sigla}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Cliente Tomador</label>
            <select
              value={clienteFiltro}
              onChange={(e) => setClienteFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            >
              <option value="todos">Todos</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">CNPJ</label>
            <input
              type="text"
              placeholder="Ex: 00.000.000..."
              value={cnpjFiltro}
              onChange={(e) => setCnpjFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Situação</label>
            <select
              value={situacaoFiltro}
              onChange={(e) => setSituacaoFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            >
              <option value="todas">Todas</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Tipo de Serviço</label>
            <select
              value={tipoServicoFiltro}
              onChange={(e) => setTipoServicoFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            >
              <option value="todos">Todos</option>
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

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Município Emissor</label>
            <select
              value={municipioFiltro}
              onChange={(e) => setMunicipioFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            >
              <option value="todos">Todos</option>
              <option value="Vitória">Vitória</option>
              <option value="Vila Velha">Vila Velha</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Status Integração GCin</label>
            <select
              value={statusIntegracaoFiltro}
              onChange={(e) => setStatusIntegracaoFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            >
              <option value="todos">Todos</option>
              <option value="Sincronizado">Sincronizado</option>
              <option value="Aguardando sincronização">Aguardando sincronização</option>
              <option value="Divergente">Divergente</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-1">Resp. Comercial</label>
            <input
              type="text"
              placeholder="Nome do consultor..."
              value={responsavelComercialFiltro}
              onChange={(e) => setResponsavelComercialFiltro(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FB6F08]"
            />
          </div>

        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveTabSub('clientes')}
          className={`px-4 py-2.5 text-xs font-extrabold transition flex items-center gap-2 border-b-2 -mb-px ${
            activeTabSub === 'clientes'
              ? 'border-[#FB6F08] text-[#FB6F08]'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Cadastros de Clientes ({filteredClientes.length})</span>
        </button>

        <button
          onClick={() => setActiveTabSub('contratos')}
          className={`px-4 py-2.5 text-xs font-extrabold transition flex items-center gap-2 border-b-2 -mb-px ${
            activeTabSub === 'contratos'
              ? 'border-[#FB6F08] text-[#FB6F08]'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Contratos Vigentes ({contratos.length})</span>
        </button>

        <button
          onClick={() => setActiveTabSub('movimentacoes')}
          className={`px-4 py-2.5 text-xs font-extrabold transition flex items-center gap-2 border-b-2 -mb-px ${
            activeTabSub === 'movimentacoes'
              ? 'border-[#FB6F08] text-[#FB6F08]'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Movimentações GCin (Somente Consulta)</span>
        </button>
      </div>

      {/* Sub-Tab 1: Listagem Principais de Clientes */}
      {activeTabSub === 'clientes' && (
        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 font-bold uppercase tracking-wider select-none">
                  <th className="p-3.5">Cliente / Razão Social</th>
                  <th className="p-3.5">CNPJ</th>
                  <th className="p-3.5">Emissora Principal</th>
                  <th className="p-3.5 text-center">Contratos</th>
                  <th className="p-3.5">Serviços Contratados</th>
                  <th className="p-3.5 text-right">Valor Mensal Atual</th>
                  <th className="p-3.5">Vigência</th>
                  <th className="p-3.5">Situação</th>
                  <th className="p-3.5 text-center">Ações</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {filteredClientes.map((cli) => {
                  const cliContratos = contratos.filter((ct) => ct.clienteId === cli.id);
                  const empresaPrinc = empresas.find((e) => e.id === cli.empresaEmissoraPrincipalId)?.sigla || 'N/D';
                  
                  const valorMensalTotal = cliContratos.reduce((a, c) => a + (c.valorMensalPrevisto || 0), 0);

                  const servicosSet = new Set<string>();
                  cliContratos.forEach((ct) => servicosSet.add(ct.tipoServico));
                  if (servicosSet.size === 0 && cli.tipoServicoPadrao) {
                    servicosSet.add(cli.tipoServicoPadrao);
                  }
                  const servicosArr = Array.from(servicosSet);

                  const minInicio = cliContratos.reduce((acc, c) => (!acc || c.dataInicioVigencia < acc ? c.dataInicioVigencia : acc), '');
                  const maxFim = cliContratos.reduce((acc, c) => (!acc || c.dataFimVigencia > acc ? c.dataFimVigencia : acc), '');

                  return (
                    <tr key={cli.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
                      <td className="p-3.5 max-w-[220px]">
                        <div className="font-extrabold text-slate-900 dark:text-slate-100 truncate" title={cli.razaoSocial}>
                          {cli.razaoSocial}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{cli.nomeFantasia}</div>
                        {cli.codigoExternoGCin && (
                          <span className="inline-block mt-0.5 text-[9px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-800/40">
                            GCin: {cli.codigoExternoGCin}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatCNPJ(cli.cnpj)}
                      </td>

                      <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        {empresaPrinc}
                      </td>

                      <td className="p-3.5 text-center font-black font-mono text-slate-900 dark:text-slate-100">
                        {cliContratos.length}
                      </td>

                      <td className="p-3.5 max-w-[180px]">
                        <div className="flex flex-wrap gap-1">
                          {servicosArr.map((serv) => {
                            const badge = SERVICO_BADGE[serv as keyof typeof SERVICO_BADGE] || SERVICO_BADGE.outros;
                            return (
                              <span key={serv} className={`px-2 py-0.5 text-[9px] font-semibold rounded-full ${badge.bg} ${badge.text}`}>
                                {serv.toUpperCase()}
                              </span>
                            );
                          })}
                        </div>
                      </td>

                      <td className="p-3.5 text-right font-black text-slate-900 dark:text-slate-100 font-mono tabular-nums whitespace-nowrap">
                        {formatCurrency(valorMensalTotal)}
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {minInicio ? `${formatDate(minInicio)} a ${formatDate(maxFim)}` : 'S/ Contrato'}
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                          cli.situacao === 'ativo'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        }`}>
                          {cli.situacao.toUpperCase()}
                        </span>
                      </td>

                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedClienteForDetails(cli)}
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 transition border border-slate-200 dark:border-slate-700"
                            title="Ver Cadastro Completo"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenEditCliente(cli)}
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition border border-slate-200 dark:border-slate-700"
                            title="Editar Cliente"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenNewContrato(cli.id)}
                            className="p-1.5 rounded-xl bg-[#FB6F08] hover:bg-[#e05f00] text-white transition shadow-sm"
                            title="Adicionar Contrato"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Lista de Contratos */}
      {activeTabSub === 'contratos' && (
        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 font-bold uppercase tracking-wider select-none">
                  <th className="p-3.5">Cód. Contrato</th>
                  <th className="p-3.5">Cliente</th>
                  <th className="p-3.5">Emissora</th>
                  <th className="p-3.5">Serviço Principal</th>
                  <th className="p-3.5 text-right">Valor Mensal</th>
                  <th className="p-3.5">Dia Venc. NF</th>
                  <th className="p-3.5">Linhas de Serviço</th>
                  <th className="p-3.5">Situação</th>
                  <th className="p-3.5 text-center">Ações</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {contratos.map((ct) => {
                  const ctLinhas = linhasServico.filter((l) => l.contratoId === ct.id);

                  return (
                    <tr key={ct.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
                      <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {ct.codigoContrato}
                      </td>

                      <td className="p-3.5 font-bold text-slate-800 dark:text-slate-200 max-w-[200px] truncate">
                        {ct.clienteNome}
                      </td>

                      <td className="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                        {ct.empresaEmissoraNome}
                      </td>

                      <td className="p-3.5 uppercase font-semibold text-slate-700 dark:text-slate-300">
                        {ct.tipoServico}
                      </td>

                      <td className="p-3.5 text-right font-black text-[#FB6F08] font-mono tabular-nums whitespace-nowrap">
                        {formatCurrency(ct.valorMensalPrevisto)}
                      </td>

                      <td className="p-3.5 font-mono text-center text-slate-700 dark:text-slate-300">
                        Dia {ct.diaVencimentoNF || 10}
                      </td>

                      <td className="p-3.5">
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-bold text-[10px]">
                          {ctLinhas.length} Linhas
                        </span>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                          ct.situacao === 'ativo'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        }`}>
                          {ct.situacao.toUpperCase()}
                        </span>
                      </td>

                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditContrato(ct)}
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition border border-slate-200 dark:border-slate-700"
                            title="Editar Parâmetros do Contrato"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Movimentações GCin (Somente Consulta) */}
      {activeTabSub === 'movimentacoes' && (
        <div className="bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3.5 rounded-2xl text-xs text-amber-800 dark:text-amber-300">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Modo Somente Consulta:</strong> As movimentações contratuais e reajustes são importados diretamente do GCin. Edições e aditivos manuais nesta tela estão bloqueados.
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 font-bold uppercase tracking-wider select-none">
                  <th className="p-3.5">Competência</th>
                  <th className="p-3.5">Tipo</th>
                  <th className="p-3.5">Contrato</th>
                  <th className="p-3.5">Linha de Serviço</th>
                  <th className="p-3.5 text-right">Valor Anterior</th>
                  <th className="p-3.5 text-right">Alteração</th>
                  <th className="p-3.5 text-right">Novo Valor</th>
                  <th className="p-3.5">Caráter</th>
                  <th className="p-3.5">Origem</th>
                  <th className="p-3.5">Data Reg. GCin</th>
                  <th className="p-3.5">Status Integração</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {filteredMovimentacoes.map((mov) => {
                  const statusInfo = STATUS_INTEGRACAO_GCIN_CONFIG[mov.statusIntegracao || 'Sincronizado'];

                  return (
                    <tr key={mov.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
                      <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {mov.competenciaEfeito}
                      </td>

                      <td className="p-3.5 font-bold uppercase text-blue-600 dark:text-blue-400">
                        {mov.tipo}
                      </td>

                      <td className="p-3.5 font-medium text-slate-800 dark:text-slate-200">
                        {mov.contratoCodigo}
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-400 max-w-[150px] truncate">
                        {mov.linhaServicoDescricao}
                      </td>

                      <td className="p-3.5 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {formatCurrency(mov.valorAnterior)}
                      </td>

                      <td className={`p-3.5 text-right font-mono font-bold tabular-nums ${mov.valorAlteracao >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {mov.valorAlteracao >= 0 ? `+${formatCurrency(mov.valorAlteracao)}` : formatCurrency(mov.valorAlteracao)}
                      </td>

                      <td className="p-3.5 text-right font-mono font-black text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatCurrency(mov.novoValorAjustado)}
                      </td>

                      <td className="p-3.5 uppercase font-semibold text-[10px] text-slate-500 dark:text-slate-400">
                        {mov.carater}
                      </td>

                      <td className="p-3.5">
                        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded font-bold text-[10px]">
                          {mov.origem}
                        </span>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(mov.dataRegistradaGCin)}
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${statusInfo.badgeBg} ${statusInfo.badgeText}`}>
                          {statusInfo.label}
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

      {/* Modals */}
      {isClienteModalOpen && (
        <ClienteModal
          isOpen={isClienteModalOpen}
          clienteEditing={clienteEditing}
          existingClientes={clientes}
          onClose={() => setIsClienteModalOpen(false)}
          onSave={(c) => {
            onSaveCliente(c);
            setIsClienteModalOpen(false);
          }}
        />
      )}

      {isContratoModalOpen && (
        <ContratoModal
          isOpen={isContratoModalOpen}
          contratoEditing={contratoEditing}
          clientes={clientes}
          empresas={empresas}
          clientePreselectedId={clientePreselectedForContract}
          existingLinhasServico={linhasServico}
          onClose={() => setIsContratoModalOpen(false)}
          onSave={(ct, linhas) => {
            onSaveContrato(ct, linhas);
            setIsContratoModalOpen(false);
          }}
        />
      )}

      {selectedClienteForDetails && (
        <ClienteDetalhesModal
          isOpen={!!selectedClienteForDetails}
          cliente={selectedClienteForDetails}
          contratos={contratos.filter((c) => c.clienteId === selectedClienteForDetails.id)}
          linhasServico={linhasServico}
          empresas={empresas}
          movimentacoes={movimentacoes.filter((m) => m.clienteId === selectedClienteForDetails.id)}
          notasFiscais={notasFiscais.filter((nf) => nf.clienteId === selectedClienteForDetails.id)}
          onClose={() => setSelectedClienteForDetails(null)}
          onEditCliente={(cliente) => {
            setSelectedClienteForDetails(null);
            handleOpenEditCliente(cliente);
          }}
          onAddContrato={(clienteId) => {
            setSelectedClienteForDetails(null);
            handleOpenNewContrato(clienteId);
          }}
          onEditContrato={(contrato) => {
            setSelectedClienteForDetails(null);
            handleOpenEditContrato(contrato);
          }}
          onOpenNovaNFComContrato={onOpenNovaNFComContrato}
        />
      )}

    </div>
  );
};
