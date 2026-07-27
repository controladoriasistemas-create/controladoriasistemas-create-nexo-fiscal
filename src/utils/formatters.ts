import { StatusNF, TipoServico, RetencoesDetail, StatusIntegracaoGCin } from '../types';

export function formatCurrency(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, decimals: number = 1): string {
  if (isNaN(value) || value === null || value === undefined) return '0%';
  return `${value.toFixed(decimals).replace('.', ',')}%`;
}

export function calcularPercentualOperacional(emitidas: number, totalPrevistas: number): number {
  if (!totalPrevistas || totalPrevistas <= 0) return 0;
  return (emitidas / totalPrevistas) * 100;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  if (dateString.includes('-')) {
    const delimiter = dateString.includes('T') ? 'T' : ' ';
    const parts = dateString.split(delimiter);
    const dateParts = parts[0].split('-');
    if (dateParts.length === 3) {
      const formattedDate = `${dateParts[2].padStart(2, '0')}/${dateParts[1].padStart(2, '0')}/${dateParts[0]}`;
      if (parts[1]) {
        return `${formattedDate} ${parts[1]}`;
      }
      return formattedDate;
    }
  }
  return dateString;
}

export function cleanCNPJ(cnpj: string): string {
  return (cnpj || '').replace(/\D/g, '');
}

export function maskCNPJ(val: string): string {
  const digits = cleanCNPJ(val).slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export function formatCNPJ(cnpj: string): string {
  if (!cnpj) return '';
  const clean = cleanCNPJ(cnpj);
  if (clean.length !== 14) return cnpj;
  return clean.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

export function calculateTotalRetencoes(ret: {
  issValor: number;
  inssValor: number;
  irrfValor: number;
  pisValor: number;
  cofinsValor: number;
  csllValor: number;
  outrasValor: number;
}): number {
  const sum = 
    (ret.issValor || 0) +
    (ret.inssValor || 0) +
    (ret.irrfValor || 0) +
    (ret.pisValor || 0) +
    (ret.cofinsValor || 0) +
    (ret.csllValor || 0) +
    (ret.outrasValor || 0);
  return Math.round(sum * 100) / 100;
}

export interface StatusConfig {
  label: string;
  badgeBg: string;
  badgeText: string;
  dotBg: string;
  description: string;
}

export const STATUS_CONFIG: Record<StatusNF, StatusConfig> = {
  'previsto': {
    label: 'Previsto',
    badgeBg: 'bg-slate-100 dark:bg-slate-800',
    badgeText: 'text-slate-700 dark:text-slate-300',
    dotBg: 'bg-slate-400',
    description: 'Faturamento planejado via contrato, aguardando início da medição',
  },
  'aguardando medição': {
    label: 'Aguardando Medição',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/40',
    badgeText: 'text-amber-700 dark:text-amber-400',
    dotBg: 'bg-amber-500',
    description: 'Aguardando validação do boletim de medição do cliente',
  },
  'liberado para emissão': {
    label: 'Liberado para Emissão',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/40',
    badgeText: 'text-blue-700 dark:text-blue-400',
    dotBg: 'bg-blue-500',
    description: 'Medição aprovada, pronto para geração de NFSe',
  },
  'emitido': {
    label: 'Emitido',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    badgeText: 'text-emerald-700 dark:text-emerald-400',
    dotBg: 'bg-emerald-500',
    description: 'Nota Fiscal emitida e registrada no sistema fiscal',
  },
  'divergente': {
    label: 'Divergente',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/40',
    badgeText: 'text-rose-700 dark:text-rose-400',
    dotBg: 'bg-rose-500',
    description: 'Inconsistência identificada no valor, medição ou tomador',
  },
  'cancelado': {
    label: 'Cancelado',
    badgeBg: 'bg-slate-200 dark:bg-slate-700',
    badgeText: 'text-slate-600 dark:text-slate-400',
    dotBg: 'bg-slate-500',
    description: 'Nota Fiscal cancelada ou anulada internamente',
  },
  'tratado': {
    label: 'Tratado',
    badgeBg: 'bg-teal-50 dark:bg-teal-950/40',
    badgeText: 'text-teal-700 dark:text-teal-400',
    dotBg: 'bg-teal-500',
    description: 'Divergência resolvida e reajustada com o cliente ou controladoria',
  },
};

export const SERVICO_BADGE: Record<TipoServico, { bg: string; text: string; label: string }> = {
  'mão de obra': { bg: 'bg-indigo-50 dark:bg-indigo-950/40', text: 'text-indigo-700 dark:text-indigo-300', label: 'Mão de Obra' },
  'vigilância': { bg: 'bg-sky-50 dark:bg-sky-950/40', text: 'text-sky-700 dark:text-sky-300', label: 'Vigilância' },
  'CFTV': { bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-700 dark:text-purple-300', label: 'CFTV' },
  'portaria': { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', label: 'Portaria' },
  'administração': { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', label: 'Administração' },
  'limpeza': { bg: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-700 dark:text-teal-300', label: 'Limpeza' },
  'conservação': { bg: 'bg-cyan-50 dark:bg-cyan-950/40', text: 'text-cyan-700 dark:text-cyan-300', label: 'Conservação' },
  'consultoria': { bg: 'bg-rose-50 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-300', label: 'Consultoria' },
  'outros': { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', label: 'Outros Serviços' },
};

export const STATUS_INTEGRACAO_GCIN_CONFIG: Record<StatusIntegracaoGCin, { badgeBg: string; badgeText: string; borderColor: string; label: string }> = {
  'Sincronizado': {
    badgeBg: 'bg-emerald-950/80',
    badgeText: 'text-emerald-400',
    borderColor: 'border-emerald-800/60',
    label: 'Sincronizado',
  },
  'Aguardando sincronização': {
    badgeBg: 'bg-amber-950/80',
    badgeText: 'text-amber-400',
    borderColor: 'border-amber-800/60',
    label: 'Aguardando Sincronização',
  },
  'Divergente': {
    badgeBg: 'bg-rose-950/80',
    badgeText: 'text-rose-400',
    borderColor: 'border-rose-800/60',
    label: 'Divergente',
  },
  'Não localizado no GCin': {
    badgeBg: 'bg-purple-950/80',
    badgeText: 'text-purple-300',
    borderColor: 'border-purple-800/60',
    label: 'Não Localizado no GCin',
  },
};
