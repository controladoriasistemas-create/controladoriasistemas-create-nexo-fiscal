import React, { useState, useMemo } from 'react';
import { 
  Eye, 
  Search, 
  FileText, 
  ExternalLink, 
  Database, 
  Mail, 
  FileCode, 
  Globe, 
  Edit, 
  Unlink,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { ItemServicoExtra, SituacaoServicoExtra, OrigemServicoExtra } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface ServicosExtrasTabelaProps {
  items: ItemServicoExtra[];
  onViewDetails: (item: ItemServicoExtra) => void;
  onActionClick: (action: string, item: ItemServicoExtra) => void;
}

type SortField = 
  | 'competencia' 
  | 'clienteNome' 
  | 'empresaEmissoraNome' 
  | 'valorEsperado' 
  | 'valorBrutoEmitido' 
  | 'diferenca' 
  | 'situacao';

export const ServicosExtrasTabela: React.FC<ServicosExtrasTabelaProps> = ({
  items,
  onViewDetails,
  onActionClick,
}) => {
  const [sortField, setSortField] = useState<SortField>('competencia');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(5);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'valorBrutoEmitido') {
        valA = (!a.nfseNumero || a.statusNfse === 'Cancelada') ? 0 : a.valorBrutoEmitido;
        valB = (!b.nfseNumero || b.statusNfse === 'Cancelada') ? 0 : b.valorBrutoEmitido;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [items, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedItems = sortedItems.slice(startIndex, startIndex + itemsPerPage);

  const renderOrigemBadge = (origem: OrigemServicoExtra) => {
    switch (origem) {
      case 'GCin':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 rounded-md border border-blue-200 dark:border-blue-900 whitespace-nowrap">
            <Database className="w-3 h-3 text-blue-600" /> GCin
          </span>
        );
      case 'E-mail':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 rounded-md border border-amber-200 dark:border-amber-900 whitespace-nowrap">
            <Mail className="w-3 h-3 text-amber-600" /> E-mail
          </span>
        );
      case 'XML da NFS-e':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 rounded-md border border-purple-200 dark:border-purple-900 whitespace-nowrap">
            <FileCode className="w-3 h-3 text-purple-600" /> XML
          </span>
        );
      case 'Portal fiscal':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 rounded-md border border-emerald-200 dark:border-emerald-900 whitespace-nowrap">
            <Globe className="w-3 h-3 text-emerald-600" /> Portal
          </span>
        );
      case 'Cadastro manual':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 rounded-md border border-slate-200 dark:border-slate-700 whitespace-nowrap">
            <Edit className="w-3 h-3 text-slate-600" /> Manual
          </span>
        );
      default:
        return <span>{origem}</span>;
    }
  };

  const renderSituacaoBadge = (situacao: SituacaoServicoExtra, semVinculo?: boolean) => {
    let badgeClass = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    
    switch (situacao) {
      case 'Aguardando validação':
        badgeClass = 'bg-amber-50 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800';
        break;
      case 'Aguardando emissão':
        badgeClass = 'bg-blue-50 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300 dark:border-blue-800';
        break;
      case 'Conciliado':
        badgeClass = 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
        break;
      case 'Divergente':
        badgeClass = 'bg-rose-50 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800';
        break;
      case 'Tratado':
        badgeClass = 'bg-purple-50 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-300 dark:border-purple-800';
        break;
      case 'Descartado':
        badgeClass = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
        break;
    }

    return (
      <div className="flex flex-wrap items-center gap-1">
        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border whitespace-nowrap ${badgeClass}`}>
          {situacao}
        </span>
        {semVinculo && (
          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 rounded-md border border-purple-300 dark:border-purple-800 inline-flex items-center gap-1 whitespace-nowrap" title="Sem vínculo com contrato recorrente">
            <Unlink className="w-3 h-3" />
            Sem vínculo
          </span>
        )}
      </div>
    );
  };

  const renderConfiancaBadge = (confianca: string) => {
    switch (confianca) {
      case 'Alta':
        return <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 rounded-md border border-emerald-300 dark:border-emerald-800">Alta</span>;
      case 'Média':
        return <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 rounded-md border border-amber-300 dark:border-amber-800">Média</span>;
      case 'Baixa':
        return <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 rounded-md border border-rose-300 dark:border-rose-800">Baixa</span>;
      default:
        return <span>{confianca}</span>;
    }
  };

  return (
    <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden transition-colors">
      
      {/* Tabela Header & Contador (Requisito 3) */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-[#DDE3EA] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase text-[#101828] dark:text-slate-300 tracking-wider">
            Tabela de Serviços Eventuais e Adicionais
          </h3>
          <span className="text-[11px] text-[#526175] dark:text-slate-400">
            Exibindo <strong className="text-[#101828] dark:text-slate-200">{paginatedItems.length}</strong> de <strong className="text-[#101828] dark:text-slate-200">{items.length}</strong> registros filtrados
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] font-medium text-[#526175] dark:text-slate-400">
            Itens por página:
          </label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="text-xs font-bold bg-white dark:bg-slate-800 border border-[#DDE3EA] dark:border-slate-700 text-[#101828] dark:text-slate-200 rounded-xl px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-[#FB6F08] cursor-pointer"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      {/* Table Container - sem rolagem horizontal em desktop, compacta e elegante (Requisito 3) */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[1100px] xl:min-w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950/80 border-b border-[#DDE3EA] dark:border-slate-800 text-[#526175] dark:text-slate-400 font-bold uppercase tracking-wider select-none">
              <th 
                className="p-3 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                onClick={() => handleSort('competencia')}
              >
                <div className="flex items-center gap-1">
                  Comp.
                  {sortField === 'competencia' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th 
                className="p-3 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition w-[15%]"
                onClick={() => handleSort('clienteNome')}
              >
                <div className="flex items-center gap-1">
                  Cliente
                  {sortField === 'clienteNome' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th 
                className="p-3 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition"
                onClick={() => handleSort('empresaEmissoraNome')}
              >
                <div className="flex items-center gap-1">
                  Empresa Emissora
                  {sortField === 'empresaEmissoraNome' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th className="p-3 w-[16%]">Serviço Extra</th>
              <th className="p-3 whitespace-nowrap">Período Exec.</th>
              <th 
                className="p-3 text-right cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition whitespace-nowrap"
                onClick={() => handleSort('valorEsperado')}
              >
                <div className="flex items-center justify-end gap-1">
                  Valor Esperado
                  {sortField === 'valorEsperado' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th className="p-3 text-center">Origem</th>
              <th className="p-3 whitespace-nowrap">NFS-e</th>
              <th 
                className="p-3 text-right cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition whitespace-nowrap"
                onClick={() => handleSort('valorBrutoEmitido')}
              >
                <div className="flex items-center justify-end gap-1">
                  Valor Emitido
                  {sortField === 'valorBrutoEmitido' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th 
                className="p-3 text-right cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition whitespace-nowrap"
                onClick={() => handleSort('diferenca')}
              >
                <div className="flex items-center justify-end gap-1">
                  Diferença
                  {sortField === 'diferenca' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th className="p-3 text-center">Confiança</th>
              <th 
                className="p-3 cursor-pointer hover:text-[#101828] dark:hover:text-slate-200 transition min-w-[150px]"
                onClick={() => handleSort('situacao')}
              >
                <div className="flex items-center gap-1">
                  Situação
                  {sortField === 'situacao' && (
                    sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                  )}
                </div>
              </th>
              <th className="p-3 text-center whitespace-nowrap min-w-[120px]">Ações</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#DDE3EA] dark:divide-slate-800/60">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={13} className="p-10 text-center text-slate-500">
                  Nenhum serviço extra encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isSemNF = !item.nfseNumero || item.statusNfse === 'Cancelada';
                const isCancelada = item.statusNfse === 'Cancelada';

                return (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group">
                    <td className="p-3 font-bold text-[#101828] dark:text-slate-200 whitespace-nowrap">
                      {item.competencia}
                    </td>
                    <td className="p-3">
                      <span 
                        title={`${item.clienteNome}\nCNPJ: ${item.cnpjTomador}`} 
                        className="font-bold text-[#101828] dark:text-slate-100 truncate max-w-[140px] xl:max-w-[160px] block cursor-help"
                      >
                        {item.clienteNome}
                      </span>
                    </td>
                    <td className="p-3">
                      <span 
                        title={item.empresaEmissoraNome}
                        className="font-semibold text-[#526175] dark:text-slate-300 truncate max-w-[130px] xl:max-w-[150px] block cursor-help"
                      >
                        {item.empresaEmissoraNome}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-[#101828] dark:text-slate-100">
                        {item.tipoServicoExtra}
                      </div>
                      <div 
                        title={item.descricao} 
                        className="text-[10px] text-[#526175] dark:text-slate-400 truncate max-w-[160px] xl:max-w-[190px] cursor-help"
                      >
                        {item.descricao}
                      </div>
                    </td>
                    <td className="p-3 font-medium text-[#526175] dark:text-slate-300 whitespace-nowrap">
                      {item.periodoExecucao}
                    </td>
                    <td className="p-3 text-right font-bold text-[#101828] dark:text-slate-100 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.valorEsperado)}
                    </td>
                    <td className="p-3 text-center">
                      {renderOrigemBadge(item.origem)}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {isCancelada ? (
                        <div className="flex flex-col">
                          <span className="line-through text-rose-500 font-semibold text-[11px]" title="NFS-e Cancelada">
                            {item.nfseNumero}
                          </span>
                          <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400">
                            Aguardando emissão
                          </span>
                        </div>
                      ) : isSemNF ? (
                        <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 italic">
                          Aguardando emissão
                        </span>
                      ) : (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {item.nfseNumero}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {isSemNF ? (
                        <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 italic block">
                          Aguardando emissão
                        </span>
                      ) : (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums block">
                          {formatCurrency(item.valorBrutoEmitido)}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap tabular-nums">
                      {isSemNF ? (
                        <span className="text-slate-400 block">-</span>
                      ) : item.diferenca === 0 ? (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 block">
                          R$ 0,00
                        </span>
                      ) : item.diferenca > 0 ? (
                        <span className="font-bold text-blue-600 dark:text-blue-400 block">
                          +{formatCurrency(item.diferenca)}
                        </span>
                      ) : (
                        <span className="font-bold text-rose-600 dark:text-rose-400 block">
                          {formatCurrency(item.diferenca)}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {renderConfiancaBadge(item.confianca)}
                    </td>
                    <td className="p-3">
                      {renderSituacaoBadge(item.situacao, item.semVinculo)}
                    </td>
                    <td className="p-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onViewDetails(item)}
                          title="Visualizar detalhes do serviço e CNPJ"
                          className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/80 rounded-lg transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onActionClick('Analisar', item)}
                          title="Analisar identificação e vínculo"
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-[#FB6F08] hover:bg-orange-50 dark:hover:bg-orange-950/40 rounded-lg transition cursor-pointer"
                        >
                          <Search className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onActionClick('Ver NFS-e', item)}
                          title="Ver NFS-e emitidas ou pendentes"
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition cursor-pointer"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onActionClick('Ver origem', item)}
                          title="Ver origem do registro"
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg transition cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-t border-[#DDE3EA] dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-[#526175] dark:text-slate-400">
            Página <strong className="text-[#101828] dark:text-slate-200">{currentPage}</strong> de <strong className="text-[#101828] dark:text-slate-200">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-xl border border-[#DDE3EA] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-xl border border-[#DDE3EA] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
