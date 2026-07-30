/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  NotaFiscal, 
  EmpresaEmissora, 
  ClienteTomador, 
  Contrato, 
  LinhaServicoContrato,
  MovimentacaoMensal,
  PerfilUsuario, 
  FiltrosNF, 
  StatusNF 
} from './types';
import { 
  INITIAL_NOTAS_FISCAIS, 
  MOCK_EMPRESAS, 
  MOCK_CLIENTES, 
  MOCK_CONTRATOS,
  MOCK_LINHAS_SERVICO,
  MOCK_MOVIMENTACOES
} from './data/mockData';
import { INITIAL_CONCILIACAO_ITEMS } from './data/mockConciliacao';
import { ItemConciliacao, TipoTratamento } from './types';
import { calcularPercentualOperacional } from './utils/formatters';
import { buscarDadosApp } from './data/supabaseRepository';
import {
  salvarClienteSupabase,
  salvarContratoSupabase,
  salvarMovimentacaoSupabase,
  salvarNotaFiscalSupabase,
} from './data/supabaseWriteRepository';
import { getSupabase } from './lib/supabaseClient';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { EmissoesView } from './components/EmissoesView';
import { ClientesContratosView } from './components/ClientesContratosView';
import { ServicosExtrasView } from './components/ServicosExtrasView';
import { MapaFaturamentoView } from './components/MapaFaturamentoView';
import { ConciliacaoView } from './components/ConciliacaoView';
import { AnalisesView } from './components/AnalisesView';
import { PendenciasView } from './components/PendenciasView';
import { ConfiguracoesView } from './components/ConfiguracoesView';
import { NFModal } from './components/NFModal';
import { LoginPreviewModal } from './components/LoginPreviewModal';

export default function App() {
  // Main Data States
  const [notasFiscais, setNotasFiscais] = useState<NotaFiscal[]>(INITIAL_NOTAS_FISCAIS);
  const [empresas, setEmpresas] = useState<EmpresaEmissora[]>(MOCK_EMPRESAS);
  const [clientes, setClientes] = useState<ClienteTomador[]>(MOCK_CLIENTES);
  const [contratos, setContratos] = useState<Contrato[]>(MOCK_CONTRATOS);
  const [linhasServico, setLinhasServico] = useState<LinhaServicoContrato[]>(MOCK_LINHAS_SERVICO);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoMensal[]>(MOCK_MOVIMENTACOES);
  const [itemsConciliacao, setItemsConciliacao] = useState<ItemConciliacao[]>(INITIAL_CONCILIACAO_ITEMS);

  useEffect(() => {
    buscarDadosApp().then((dados) => {
      if (!dados) return; // Supabase não configurado ou erro — mantém o mock
      setEmpresas(dados.empresas.length > 0 ? dados.empresas : MOCK_EMPRESAS);
      setClientes(dados.clientes.length > 0 ? dados.clientes : MOCK_CLIENTES);
      setContratos(dados.contratos.length > 0 ? dados.contratos : MOCK_CONTRATOS);
      setLinhasServico(dados.linhasServico.length > 0 ? dados.linhasServico : MOCK_LINHAS_SERVICO);
      setMovimentacoes(dados.movimentacoes.length > 0 ? dados.movimentacoes : MOCK_MOVIMENTACOES);
    });
  }, []);

  // Settings & User State
  const [currentProfile, setCurrentProfile] = useState<PerfilUsuario>('faturamento');
  const [metaOperacional, setMetaOperacional] = useState<number>(85);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [competenciaSelecionada, setCompetenciaSelecionada] = useState<string>('07/2026');
  const [searchTermGlobal, setSearchTermGlobal] = useState<string>('');

  const handleProfileChange = (profile: PerfilUsuario) => {
    setCurrentProfile(profile);
    if (profile !== 'faturamento' && activeTab === 'mapa-faturamento') {
      setActiveTab('dashboard');
    }
  };

  // Filter State for Emissões view
  const [filtrosNF, setFiltrosNF] = useState<FiltrosNF>({
    competencia: 'todas',
    empresaId: 'todas',
    clienteId: 'todas',
    tipoServico: 'todos',
    municipio: 'todos',
    status: 'todos',
    busca: '',
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingNF, setEditingNF] = useState<NotaFiscal | null>(null);
  const [isLoginPreviewOpen, setIsLoginPreviewOpen] = useState<boolean>(true);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return; // não configurado, mantém o fluxo antigo
    supabase.auth.getSession().then(async ({ data }: any) => {
      if (!data.session) return;
      const { data: perfilRow } = await supabase
        .from('perfis_acesso')
        .select('perfil, nome, ativo')
        .eq('user_id', data.session.user.id)
        .maybeSingle();
      if (perfilRow && perfilRow.ativo) {
        setCurrentProfile(perfilRow.perfil);
        setIsLoginPreviewOpen(false);
      }
    });
  }, []);

  // Competencias list derived dynamically
  const todasCompetencias = useMemo(() => {
    const setComp = new Set(notasFiscais.map((n) => n.competencia));
    return Array.from(setComp).sort().reverse();
  }, [notasFiscais]);

  // Counts for notifications & pending items
  const pendingCount = useMemo(() => {
    return notasFiscais.filter((n) => 
      n.status === 'previsto' || n.status === 'aguardando medição' || n.status === 'liberado para emissão'
    ).length;
  }, [notasFiscais]);

  const divergenteCount = useMemo(() => {
    return notasFiscais.filter((n) => n.status === 'divergente').length;
  }, [notasFiscais]);

  // Meta Operacional achieved rate calculation for selected competence
  const metaAtualAtingida = useMemo(() => {
    const compRef = competenciaSelecionada === 'todas' ? '07/2026' : competenciaSelecionada;
    const listComp = notasFiscais.filter((n) => n.competencia === compRef);
    if (listComp.length === 0) return 0;
    const emitidasCount = listComp.filter((n) => n.status === 'emitido').length;
    return calcularPercentualOperacional(emitidasCount, listComp.length);
  }, [notasFiscais, competenciaSelecionada]);

  // Handlers
  const handleOpenNovaNF = () => {
    setEditingNF(null);
    setIsModalOpen(true);
  };

  const handleOpenNovaNFComContrato = (ct: Contrato) => {
    const cli = clientes.find((c) => c.id === ct.clienteId);
    
    const draftNF: NotaFiscal = {
      id: `nf-ct-${Date.now()}`,
      numeroNF: '',
      empresaEmissoraId: ct.empresaEmissoraId,
      empresaEmissoraNome: ct.empresaEmissoraNome,
      clienteId: ct.clienteId,
      clienteNome: ct.clienteNome,
      cnpjTomador: cli?.cnpj || '12345678000199',
      competencia: competenciaSelecionada === 'todas' ? '07/2026' : competenciaSelecionada,
      dataEmissao: '',
      municipioEmissor: ct.municipioEmissor,
      tipoServico: ct.tipoServico,
      valorPrevisto: ct.valorMensalPrevisto,
      valorBruto: 0,
      retencoes: {
        issValor: 0,
        inssValor: 0,
        irrfValor: 0,
        pisValor: 0,
        cofinsValor: 0,
        csllValor: 0,
        outrasValor: 0,
        totalRetencoes: 0,
      },
      valorLiquido: 0,
      status: 'liberado para emissão',
      observacoes: `Lançado via contrato ${ct.codigoContrato}.`,
      historico: [
        {
          id: `hist-${Date.now()}`,
          dataHora: new Date().toISOString().replace('T', ' ').substring(0, 16),
          perfil: currentProfile,
          usuarioNome: `Usuário (${currentProfile.toUpperCase()})`,
          acao: 'Abertura por Contrato',
          detalhes: `Gerado a partir do contrato ${ct.codigoContrato}`,
        }
      ]
    };

    setEditingNF(draftNF);
    setIsModalOpen(true);
  };

  const handleSelectNF = (nf: NotaFiscal) => {
    setEditingNF(nf);
    setIsModalOpen(true);
  };

  const handleSaveNF = async (savedNF: NotaFiscal) => {
    const salva = (await salvarNotaFiscalSupabase(savedNF)) || savedNF;

    setNotasFiscais((prev) => {
      const idx = prev.findIndex((n) => n.id === savedNF.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = salva;
        return copy;
      }
      return [salva, ...prev];
    });
  };

  const handleDeleteNF = (id: string) => {
    setNotasFiscais((prev) => prev.filter((n) => n.id !== id));
  };

  const handleUpdateStatusSingle = (id: string, newStatus: StatusNF, observacaoOuMotivo?: string) => {
    setNotasFiscais((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          return {
            ...n,
            status: newStatus,
            observacoes: observacaoOuMotivo
              ? `${n.observacoes ? n.observacoes + ' | ' : ''}${observacaoOuMotivo}`
              : n.observacoes,
            divergenciaMotivo: newStatus === 'divergente' ? observacaoOuMotivo : n.divergenciaMotivo,
            historico: [
              ...n.historico,
              {
                id: `hist-${Date.now()}`,
                dataHora: new Date().toISOString().replace('T', ' ').substring(0, 16),
                perfil: currentProfile,
                usuarioNome: `Usuário (${currentProfile.toUpperCase()})`,
                acao: `Status alterado para ${newStatus.toUpperCase()}`,
                detalhes: observacaoOuMotivo || 'Atualização via central de pendências',
              },
            ],
          };
        }
        return n;
      })
    );
  };

  const handleUpdateStatusBatch = (ids: string[], newStatus: StatusNF) => {
    setNotasFiscais((prev) =>
      prev.map((n) => {
        if (ids.includes(n.id)) {
          return {
            ...n,
            status: newStatus,
            historico: [
              ...n.historico,
              {
                id: `hist-${Date.now()}`,
                dataHora: new Date().toISOString().replace('T', ' ').substring(0, 16),
                perfil: currentProfile,
                usuarioNome: `Usuário (${currentProfile.toUpperCase()})`,
                acao: `Atualização em Lote -> ${newStatus.toUpperCase()}`,
                detalhes: 'Lote processado no painel de emissões',
              },
            ],
          };
        }
        return n;
      })
    );
  };

  // Handlers for Clientes, Contratos and Movimentações
  const handleSaveCliente = async (cliData: Omit<ClienteTomador, 'id'> | ClienteTomador) => {
    const salvo = await salvarClienteSupabase(cliData);
    const isUpdate = 'id' in cliData && !!cliData.id;

    setClientes((prev) => {
      if (isUpdate) {
        const idOriginal = (cliData as ClienteTomador).id;
        return prev.map((c) => (c.id === idOriginal ? (salvo || (cliData as ClienteTomador)) : c));
      }
      const novoCliente: ClienteTomador = salvo || { ...(cliData as any), id: `cli-${Date.now()}` };
      return [novoCliente, ...prev];
    });
  };

  const handleSaveContrato = async (savedContrato: Contrato, newLinhas: LinhaServicoContrato[]) => {
    const resultado = await salvarContratoSupabase(savedContrato, newLinhas);
    const contratoFinal = resultado?.contrato || savedContrato;
    const linhasFinal = resultado?.linhas.length ? resultado.linhas : newLinhas;

    setContratos((prev) => {
      const idx = prev.findIndex((c) => c.id === savedContrato.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = contratoFinal;
        return copy;
      }
      return [contratoFinal, ...prev];
    });

    setLinhasServico((prev) => {
      const filtered = prev.filter((ls) => ls.contratoId !== savedContrato.id && ls.contratoId !== contratoFinal.id);
      return [...filtered, ...linhasFinal];
    });
  };

  const handleSaveMovimentacao = async (mov: MovimentacaoMensal) => {
    const salva = (await salvarMovimentacaoSupabase(mov)) || mov;

    setMovimentacoes((prev) => {
      const idx = prev.findIndex((m) => m.id === mov.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = salva;
        return copy;
      }
      return [salva, ...prev];
    });

    if (salva.status === 'aprovado' || salva.status === 'aplicado') {
      setContratos((prev) =>
        prev.map((c) => (c.id === salva.contratoId ? { ...c, valorMensalPrevisto: salva.novoValor } : c))
      );
    }
  };

  const handleUpdateMovimentacaoStatus = (movId: string, newStatus: MovimentacaoMensal['status']) => {
    setMovimentacoes((prev) =>
      prev.map((m) => {
        if (m.id === movId) {
          if (newStatus === 'aprovado' || newStatus === 'aplicado') {
            setContratos((cList) =>
              cList.map((c) => (c.id === m.contratoId ? { ...c, valorMensalPrevisto: m.novoValor } : c))
            );
          }
          return { ...m, status: newStatus };
        }
        return m;
      })
    );
  };

  // Sync global search with Emissões search filter if typed in header
  const handleGlobalSearch = (val: string) => {
    setSearchTermGlobal(val);
    setFiltrosNF((prev) => ({ ...prev, busca: val }));
  };

  // Conciliação Handlers
  const handleUpdateConciliacaoItem = (updated: ItemConciliacao) => {
    setItemsConciliacao((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const handleTreatDivergence = (
    itemId: string,
    treatmentData: {
      tipoTratamento: TipoTratamento;
      justificativa: string;
      responsavel: string;
      documentoReferencia: string;
      resultado: string;
    }
  ) => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setItemsConciliacao((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            situacao: 'Tratado',
            tipoTratamento: treatmentData.tipoTratamento,
            justificativa: treatmentData.justificativa,
            responsavel: treatmentData.responsavel,
            documentoReferencia: treatmentData.documentoReferencia,
            resultadoTratamento: treatmentData.resultado,
            dataTratamento: nowStr,
            historico: [
              ...item.historico,
              {
                id: `hist-${Date.now()}`,
                dataHora: nowStr,
                perfil: currentProfile,
                usuarioNome: treatmentData.responsavel,
                acao: `Divergência tratada (${treatmentData.tipoTratamento})`,
                detalhes: `Justificativa: ${treatmentData.justificativa} | Doc: ${treatmentData.documentoReferencia || 'Sem doc'}`,
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const handleLinkNFSE = (itemId: string, selectedNfIds: string[]) => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setItemsConciliacao((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const linkedNFs = notasFiscais.filter((n) => selectedNfIds.includes(n.id));
          const novoBrutoTotal = linkedNFs.reduce((acc, curr) => acc + curr.valorBruto, 0);
          const novoLiquidoTotal = linkedNFs.reduce((acc, curr) => acc + curr.valorLiquido, 0);
          const novaDiferenca = novoBrutoTotal - item.valorPrevistoAjustado;
          const numeros = linkedNFs.map((n) => n.numeroNF).filter(Boolean);

          let novaSituacao = item.situacao;
          if (linkedNFs.length === 0) {
            novaSituacao = 'Pendente de emissão';
          } else if (Math.abs(novaDiferenca) < 0.01) {
            novaSituacao = 'Conciliado';
          } else {
            novaSituacao = 'Valor divergente';
          }

          return {
            ...item,
            nfsEIds: selectedNfIds,
            numerosNFSE: numeros,
            valorBrutoEmitidoTotal: novoBrutoTotal,
            valorLiquidoEmitidoTotal: novoLiquidoTotal,
            diferenca: novaDiferenca,
            situacao: novaSituacao,
            historico: [
              ...item.historico,
              {
                id: `hist-${Date.now()}`,
                dataHora: nowStr,
                perfil: currentProfile,
                usuarioNome: `Usuário (${currentProfile.toUpperCase()})`,
                acao: 'Vínculos de NFS-e atualizados',
                detalhes: `Vínculo com ${selectedNfIds.length} nota(s) fiscal(is). Nova diferença: R$ ${novaDiferenca.toLocaleString('pt-BR')}`,
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const handleReopenItem = (itemId: string) => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setItemsConciliacao((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const novaSituacao = Math.abs(item.diferenca) > 0.01 ? 'Valor divergente' : 'Conciliado';
          return {
            ...item,
            situacao: novaSituacao,
            historico: [
              ...item.historico,
              {
                id: `hist-${Date.now()}`,
                dataHora: nowStr,
                perfil: currentProfile,
                usuarioNome: `Usuário (${currentProfile.toUpperCase()})`,
                acao: 'Reabertura de Divergência',
                detalhes: 'Item reaberto para reavaliação fiscal.',
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const handleMarkForAnalysis = (itemId: string, justificativa: string) => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setItemsConciliacao((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            situacao: 'Em análise',
            justificativa,
            historico: [
              ...item.historico,
              {
                id: `hist-${Date.now()}`,
                dataHora: nowStr,
                perfil: currentProfile,
                usuarioNome: `Usuário (${currentProfile.toUpperCase()})`,
                acao: 'Encaminhado para Análise',
                detalhes: justificativa,
              },
            ],
          };
        }
        return item;
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] dark:bg-slate-950 text-[#101828] dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white transition-colors duration-200">
      
      {/* Top Header */}
      <Header
        currentProfile={currentProfile}
        onProfileChange={handleProfileChange}
        competenciaSelecionada={competenciaSelecionada}
        onCompetenciaChange={setCompetenciaSelecionada}
        todasCompetencias={todasCompetencias}
        pendingCount={pendingCount}
        divergenteCount={divergenteCount}
        onOpenNovaNF={handleOpenNovaNF}
        onNavigatePendencias={() => setActiveTab('pendencias')}
        onOpenLoginPreview={() => setIsLoginPreviewOpen(true)}
        searchTerm={searchTermGlobal}
        onSearchChange={handleGlobalSearch}
      />

      {/* Main Body */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          pendingCount={pendingCount}
          divergenteCount={divergenteCount}
          metaOperacional={metaOperacional}
          metaAtualAtingida={metaAtualAtingida}
          currentProfile={currentProfile}
        />

        {/* Content View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          
          {activeTab === 'dashboard' && (
            <DashboardView
              notasFiscais={notasFiscais}
              empresas={empresas}
              competenciaAtual={competenciaSelecionada}
              metaOperacional={metaOperacional}
              onNavigateEmissoes={() => setActiveTab('emissoes')}
              onNavigatePendencias={() => setActiveTab('pendencias')}
              onSelectNF={handleSelectNF}
            />
          )}

          {activeTab === 'mapa-faturamento' && (
            <MapaFaturamentoView
              competencia={competenciaSelecionada}
            />
          )}

          {activeTab === 'emissoes' && (
            <EmissoesView
              notasFiscais={notasFiscais}
              empresas={empresas}
              clientes={clientes}
              competencias={todasCompetencias}
              filtros={filtrosNF}
              currentProfile={currentProfile}
              onFiltrosChange={setFiltrosNF}
              onOpenNovaNF={handleOpenNovaNF}
              onSelectNF={handleSelectNF}
              onUpdateStatusBatch={handleUpdateStatusBatch}
              onUpdateStatusSingle={handleUpdateStatusSingle}
            />
          )}

          {activeTab === 'clientes' && (
            <ClientesContratosView
              clientes={clientes}
              contratos={contratos}
              empresas={empresas}
              notasFiscais={notasFiscais}
              linhasServico={linhasServico}
              movimentacoes={movimentacoes}
              onSaveCliente={handleSaveCliente}
              onSaveContrato={handleSaveContrato}
              onSaveMovimentacao={handleSaveMovimentacao}
              onUpdateMovimentacaoStatus={handleUpdateMovimentacaoStatus}
              onOpenNovaNFComContrato={handleOpenNovaNFComContrato}
            />
          )}

          {activeTab === 'servicos-extras' && (
            <ServicosExtrasView />
          )}

          {activeTab === 'conciliacao' && (
            <ConciliacaoView
              items={itemsConciliacao}
              empresas={empresas}
              clientes={clientes}
              contratos={contratos}
              linhasServico={linhasServico}
              notasFiscais={notasFiscais}
              competenciaAtual={competenciaSelecionada}
              todasCompetencias={todasCompetencias}
              currentProfile={currentProfile}
              metaOperacional={metaOperacional}
              onProfileChange={handleProfileChange}
              onUpdateItem={handleUpdateConciliacaoItem}
              onTreatDivergence={handleTreatDivergence}
              onLinkNFSE={handleLinkNFSE}
              onReopenItem={handleReopenItem}
              onMarkForAnalysis={handleMarkForAnalysis}
            />
          )}

          {activeTab === 'analises' && (
            <AnalisesView
              notasFiscais={notasFiscais}
              empresas={empresas}
              competencia={competenciaSelecionada}
            />
          )}

          {activeTab === 'pendencias' && (
            <PendenciasView
              notasFiscais={notasFiscais}
              currentProfile={currentProfile}
              onUpdateStatus={handleUpdateStatusSingle}
              onSelectNF={handleSelectNF}
            />
          )}

          {activeTab === 'configuracoes' && (
            <ConfiguracoesView
              metaOperacional={metaOperacional}
              onMetaOperacionalChange={setMetaOperacional}
              empresas={empresas}
              currentProfile={currentProfile}
              onProfileChange={setCurrentProfile}
            />
          )}

        </main>

      </div>

      {/* Global Footer */}
      <footer className="bg-white dark:bg-slate-900/90 border-t border-[#DDE3EA] dark:border-slate-800 text-xs text-[#526175] dark:text-slate-400 py-4 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-semibold text-[#101828] dark:text-slate-300">
            Grupo Condonal | Nexo Fiscal | Sistema interno
          </span>
          <span className="text-[11px] text-[#526175] dark:text-slate-400">
            v1.0 &bull; Gestão Fiscal de Serviços
          </span>
        </div>
      </footer>

      {/* NF Create / Edit Modal */}
      <NFModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialNF={editingNF}
        empresas={empresas}
        clientes={clientes}
        allNFs={notasFiscais}
        competenciaPadrao={competenciaSelecionada}
        currentProfile={currentProfile}
        onSave={handleSaveNF}
        onDelete={handleDeleteNF}
      />

      {/* Future Access / Login Screen Preview Modal */}
      <LoginPreviewModal
        isOpen={isLoginPreviewOpen}
        onClose={() => setIsLoginPreviewOpen(false)}
        podeFechar={false}
        onLoginSucesso={(perfil, nome) => {
          setCurrentProfile(perfil);
          setIsLoginPreviewOpen(false);
        }}
      />

    </div>
  );
}
