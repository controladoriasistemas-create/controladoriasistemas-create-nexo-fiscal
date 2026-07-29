// src/integrations/index.ts

import {
  MockConciliacaoRepository,
  MockNotaFiscalRepository,
  MockContratoRepository,
  MockClienteRepository,
  MockMovimentacaoRepository
} from './adapters/mockAdapters';

import {
  IConciliacaoRepository,
  INotaFiscalRepository,
  IContratoRepository,
  IClienteRepository,
  IMovimentacaoRepository
} from './types';

// Instâncias singulares dos adaptadores mock
const mockConciliacaoAdapter = new MockConciliacaoRepository();
const mockNotaFiscalAdapter = new MockNotaFiscalRepository();
const mockContratoAdapter = new MockContratoRepository();
const mockClienteAdapter = new MockClienteRepository();
const mockMovimentacaoAdapter = new MockMovimentacaoRepository();

/**
 * Retorna o adaptador de Conciliação.
 */
export function getConciliacaoAdapter(): IConciliacaoRepository {
  return mockConciliacaoAdapter;
}

/**
 * Retorna o adaptador de Nota Fiscal.
 */
export function getNotaFiscalAdapter(): INotaFiscalRepository {
  return mockNotaFiscalAdapter;
}

/**
 * Retorna o adaptador de Contratos.
 */
export function getContratoAdapter(): IContratoRepository {
  return mockContratoAdapter;
}

/**
 * Retorna o adaptador de Clientes.
 */
export function getClienteAdapter(): IClienteRepository {
  return mockClienteAdapter;
}

/**
 * Retorna o adaptador de Movimentações.
 */
export function getMovimentacaoAdapter(): IMovimentacaoRepository {
  return mockMovimentacaoAdapter;
}

export * from './types';
export * from './adapters/mockAdapters';
