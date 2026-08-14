import { ProfileInfo } from '../types';

export const PROFILES: ProfileInfo[] = [
  { id: 'faturamento', nome: 'Faturamento', cargo: 'Equipe de Faturamento', descricao: 'Consulta, importação e acompanhamento fiscal.', corBadge: 'bg-blue-600 text-white' },
  { id: 'controladoria', nome: 'Controladoria', cargo: 'Equipe de Controladoria', descricao: 'Validação, auditoria e tratamento de divergências.', corBadge: 'bg-amber-600 text-white' },
  { id: 'lideranca', nome: 'Liderança', cargo: 'Gestão', descricao: 'Visão gerencial e indicadores consolidados.', corBadge: 'bg-emerald-600 text-white' },
  { id: 'admin', nome: 'Administrador', cargo: 'Administração do sistema', descricao: 'Configuração, acesso e gestão técnica.', corBadge: 'bg-slate-800 text-white' },
];
