// src/integrations/types.ts

import {
  ItemConciliacao,
  FiltrosConciliacao,
  NotaFiscal,
  FiltrosNF,
  Contrato,
  ClienteTomador,
  MovimentacaoMensal,
  SituacaoConciliacao
} from '../types';

/**
 * Resposta genérica para os repositórios da camada de integração.
 */
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

/**
 * Repositório para consulta e atualização de Itens de Conciliação.
 */
export interface IConciliacaoRepository {
  listarItens(filtros?: Partial<FiltrosConciliacao>): Promise<ApiResponse<ItemConciliacao[]>>;
  obterPorId(id: string): Promise<ApiResponse<ItemConciliacao>>;
  atualizarSituacao(id: string, novaSituacao: SituacaoConciliacao, responsavel: string, justificativa?: string): Promise<ApiResponse<ItemConciliacao>>;
  atualizarValorPrevisto(id: string, novoValor: number, responsavel: string): Promise<ApiResponse<ItemConciliacao>>;
}

/**
 * Repositório para Notas Fiscais.
 */
export interface INotaFiscalRepository {
  listarNotas(filtros?: Partial<FiltrosNF>): Promise<ApiResponse<NotaFiscal[]>>;
  obterPorId(id: string): Promise<ApiResponse<NotaFiscal>>;
  atualizarStatus(id: string, novoStatus: string, usuario: string): Promise<ApiResponse<NotaFiscal>>;
}

/**
 * Repositório para Contratos.
 */
export interface IContratoRepository {
  listarContratos(clienteId?: string): Promise<ApiResponse<Contrato[]>>;
  obterPorId(id: string): Promise<ApiResponse<Contrato>>;
}

/**
 * Repositório para Clientes Tomadores.
 */
export interface IClienteRepository {
  listarClientes(): Promise<ApiResponse<ClienteTomador[]>>;
  obterPorId(id: string): Promise<ApiResponse<ClienteTomador>>;
}

/**
 * Repositório para Movimentações Mensais.
 */
export interface IMovimentacaoRepository {
  listarMovimentacoes(competencia?: string): Promise<ApiResponse<MovimentacaoMensal[]>>;
  registrarMovimentacao(movimentacao: Omit<MovimentacaoMensal, 'id'>): Promise<ApiResponse<MovimentacaoMensal>>;
}
