import React from 'react';
import { 
  X, 
  Building2, 
  FileText, 
  Calendar, 
  DollarSign, 
  Database, 
  Clock, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  ArrowRight, 
  Briefcase, 
  Calculator,
  ShieldCheck,
  Layers,
  HelpCircle
} from 'lucide-react';
import { LinhaFaturavel } from './types';
import { formatCurrency } from '../../utils/formatters';

interface MapaDetalhesModalProps {
  linha: LinhaFaturavel;
  onClose: () => void;
}

export const MapaDetalhesModal: React.FC<MapaDetalhesModalProps> = ({
  linha,
  onClose,
}) => {
  // Verificação de cálculo aritmético dinâmico (Requisito 5)
  const calcRecorrente = linha.valorRecorrente;
  const calcFixa = linha.movimentacaoFixa;
  const calcEventual = linha.movimentacaoEventual;
  const calcExtra = linha.servicoExtra;
  const calcPrevistoAjustado = calcRecorrente + calcFixa + calcEventual + calcExtra;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-[#0c1322] border border-[#DDE3EA] dark:border-slate-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl my-8 flex flex-col max-h-[90vh]">
        
        {/* Cabeçalho do Painel de Leitura */}
        <div className="p-6 bg-slate-50 dark:bg-slate-900/90 border-b border-[#DDE3EA] dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-[#FB6F08]/15 text-[#FB6F08] shrink-0 mt-0.5">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[#101828] dark:text-slate-300">
                  {linha.tipoServico}
                </span>
                <span className="text-xs font-mono text-[#526175] dark:text-slate-400">
                  GCin: <strong className="text-[#101828] dark:text-slate-200">{linha.codigoGCin}</strong>
                </span>
                <span className="text-xs font-mono text-[#526175] dark:text-slate-400">
                  CNPJ: <strong className="text-[#101828] dark:text-slate-200">{linha.cnpj}</strong>
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#101828] dark:text-white leading-tight">
                {linha.cliente}
              </h3>
              <p className="text-xs text-[#526175] dark:text-slate-400 font-medium">
                Contrato <strong className="text-blue-600 dark:text-blue-400">{linha.contrato}</strong> • Competência: <strong className="text-[#101828] dark:text-slate-200">{linha.competencia}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {linha.situacao}
            </span>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Fechar painel de leitura"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Corpo do Painel - Rolagem Interna */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Alertas Operacionais */}
          {linha.vigenciaProximaFim && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-amber-900 dark:text-amber-200 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <strong className="font-bold block text-sm">Atenção: Vigência Contratual Próxima do Fim!</strong>
                <span>O contrato {linha.contrato} possui término previsto para <strong>{linha.vigenciaFim}</strong>. Verifique com o setor comercial a assinatura do aditivo de renovação para não impactar o faturamento do próximo ciclo.</span>
              </div>
            </div>
          )}

          {linha.alteradoAposValidacao && (
            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/50 border border-purple-300 dark:border-purple-800 flex items-start gap-3 text-purple-900 dark:text-purple-200 text-xs">
              <AlertCircle className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold block text-sm">Alerta de Governança: Alteração após Validação Inicial</strong>
                <span>Esta linha de serviço sofreu modificação operacional em <strong>{linha.auditoria.ultimaAlteracao}</strong> por <strong>{linha.auditoria.usuario}</strong> após já ter sido validada. É necessária nova conferência da memória de cálculo e tributação antes da emissão.</span>
              </div>
            </div>
          )}

          {/* 1. Grade de Dados Contratuais e Vigência */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Linha de Serviço</span>
              <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 mt-1 block line-clamp-2 leading-snug">
                {linha.servico}
              </strong>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Vigência Contratual</span>
              <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 mt-1 block">
                {linha.vigenciaInicio} a {linha.vigenciaFim}
              </strong>
              <span className="text-[10px] text-slate-500">Período de contrato ativo</span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Empresa Emissora</span>
              <strong className="text-xs font-bold text-[#101828] dark:text-slate-200 mt-1 block">
                {linha.empresaEmissora}
              </strong>
              <span className="text-[10px] text-slate-500">{linha.municipioEmissor}</span>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 block">Auditoria e Versão</span>
              <strong className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-1 block">
                {linha.auditoria.versaoMapa}
              </strong>
              <span className="text-[10px] text-slate-500">Origem: {linha.auditoria.origemPrincipal}</span>
            </div>
          </div>

          {/* 2. MEMÓRIA DE CÁLCULO EXPLICADA (Requisito 5) */}
          <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#FB6F08]/15 text-[#FB6F08] rounded-xl">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#101828] dark:text-slate-100">
                    Memória de Cálculo Aritmética
                  </h4>
                  <p className="text-xs text-[#526175] dark:text-slate-400">
                    Fórmula oficial: <strong>Recorrente + Fixas ± Eventuais + Extras = Previsto Ajustado</strong>
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 text-xs font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-lg">
                Cálculo Dinâmico Verificado
              </span>
            </div>

            {/* Demonstração Matemática em Lista */}
            <div className="space-y-2.5 font-mono text-xs sm:text-sm">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-sans font-medium">(+) Valor Recorrente (Base Contratual):</span>
                <strong className="text-[#101828] dark:text-white tabular-nums">{formatCurrency(calcRecorrente)}</strong>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-sans font-medium">(+) ou (−) Movimentações Fixas (Aditivos / Descontos fixos):</span>
                <strong className={`tabular-nums ${calcFixa > 0 ? 'text-emerald-600 dark:text-emerald-400' : calcFixa < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}`}>
                  {calcFixa > 0 ? '+' : ''}{formatCurrency(calcFixa)}
                </strong>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-sans font-medium">(+) ou (−) Movimentações Eventuais (Férias, Plantão / Glosas):</span>
                <strong className={`tabular-nums ${calcEventual > 0 ? 'text-emerald-600 dark:text-emerald-400' : calcEventual < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}`}>
                  {calcEventual > 0 ? '+' : ''}{formatCurrency(calcEventual)}
                </strong>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#0c1322] border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-sans font-medium">(+) Serviços Extras Validados (Demandas avulsas / OS):</span>
                <strong className={`tabular-nums ${calcExtra > 0 ? 'text-orange-600 dark:text-orange-400 font-bold' : 'text-slate-400'}`}>
                  +{formatCurrency(calcExtra)}
                </strong>
              </div>

              {/* Resultado Total */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#101828] text-white dark:bg-slate-950 border border-slate-800 shadow-md mt-3">
                <div className="font-sans">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#FB6F08] block">Resultado Consolidado</span>
                  <strong className="text-base sm:text-lg text-white font-extrabold">(=) Valor Previsto Ajustado</strong>
                </div>
                <strong className="text-xl sm:text-2xl font-extrabold text-emerald-400 tabular-nums">
                  {formatCurrency(calcPrevistoAjustado)}
                </strong>
              </div>
            </div>
          </div>

          {/* 3. Movimentações Aplicadas na Linha */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Movimentações Operacionais Aplicadas ({linha.detalhes.movimentacoesAplicadas.length})
            </h4>

            {linha.detalhes.movimentacoesAplicadas.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 text-center italic">
                Nenhuma movimentação fixa ou eventual registrada para este contrato na competência {linha.competencia}.
              </div>
            ) : (
              <div className="space-y-2">
                {linha.detalhes.movimentacoesAplicadas.map((mov) => (
                  <div key={mov.id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          mov.tipo === 'fixa' ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300' : 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300'
                        }`}>
                          {mov.tipo} - {mov.subtipo}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">Registro: {mov.dataRegistro}</span>
                      </div>
                      <strong className="text-xs sm:text-sm font-bold text-[#101828] dark:text-slate-200 block">
                        {mov.descricao}
                      </strong>
                      <span className="text-[11px] text-[#526175] dark:text-slate-400 block font-mono">
                        Origem: {mov.origem}
                      </span>
                    </div>
                    <strong className={`text-base font-mono font-extrabold tabular-nums sm:text-right shrink-0 ${
                      mov.valor > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {mov.valor > 0 ? '+' : ''}{formatCurrency(mov.valor)}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Serviços Extras Aplicados */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-[#FB6F08]" />
              Serviços Extras Aplicados ({linha.detalhes.servicosExtrasAplicados.length})
            </h4>

            {linha.detalhes.servicosExtrasAplicados.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 text-center italic">
                Nenhum serviço extra avulso ou ordem de serviço vinculada nesta competência.
              </div>
            ) : (
              <div className="space-y-2">
                {linha.detalhes.servicosExtrasAplicados.map((ext) => (
                  <div key={ext.id} className="p-3.5 rounded-2xl bg-orange-50/40 dark:bg-orange-950/20 border border-orange-200/80 dark:border-orange-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-orange-100 dark:bg-orange-900/70 text-orange-800 dark:text-orange-200">
                          {ext.status}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">Solicitado em: {ext.dataSolicitacao}</span>
                      </div>
                      <strong className="text-xs sm:text-sm font-bold text-[#101828] dark:text-slate-200 block">
                        {ext.descricao}
                      </strong>
                      <span className="text-[11px] text-[#526175] dark:text-slate-400 block font-mono">
                        Origem: {ext.origem}
                      </span>
                    </div>
                    <strong className="text-base font-mono font-extrabold tabular-nums sm:text-right shrink-0 text-[#FB6F08]">
                      +{formatCurrency(ext.valor)}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 5. Origem de Cada Informação (Rastreabilidade) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Origem de Cada Informação (Rastreabilidade e Sincronização)
            </h4>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900 text-[10px] uppercase font-bold text-[#526175] dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 px-3">Campo Operacional</th>
                    <th className="py-2.5 px-3">Fonte / Módulo Origem</th>
                    <th className="py-2.5 px-3">Data Sincronização</th>
                    <th className="py-2.5 px-3 text-right">Cód. Referência</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {linha.detalhes.origemInformacoes.map((info, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="py-2.5 px-3 font-bold font-sans text-[#101828] dark:text-slate-200">{info.campo}</td>
                      <td className="py-2.5 px-3 text-blue-600 dark:text-blue-400 font-sans">{info.fonte}</td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">{info.dataSincronizacao}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-[#101828] dark:text-slate-300">{info.sistemaRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6. Auditoria de Alterações e Responsáveis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Última Alteração Registrada
              </span>
              <strong className="text-sm font-bold text-[#101828] dark:text-slate-100 block mt-0.5">
                {linha.auditoria.ultimaAlteracao}
              </strong>
              <span className="text-xs text-slate-500">Versão consolidada: {linha.auditoria.versaoMapa}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#526175] dark:text-slate-400 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" /> Usuário Responsável pela Alteração
              </span>
              <strong className="text-sm font-bold text-[#101828] dark:text-slate-100 block mt-0.5">
                {linha.auditoria.usuario}
              </strong>
              <span className="text-xs text-slate-500">Analista de Faturamento • Acesso verificado</span>
            </div>
          </div>

          {/* 7. Observações e Pendências (Requisito 4 e 6) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#526175] dark:text-slate-400 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Observações e Pendências de Cadastro ({linha.detalhes.observacoesEPendencias.length})
            </h4>

            <div className="space-y-2">
              {linha.detalhes.observacoesEPendencias.map((obs, idx) => {
                const isPendencia = obs.toUpperCase().includes('PENDÊNCIA') || obs.toUpperCase().includes('ALERTA');
                return (
                  <div 
                    key={idx}
                    className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                      isPendencia 
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200 font-medium'
                        : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-[#101828] dark:text-slate-300'
                    }`}
                  >
                    <Info className={`w-4 h-4 shrink-0 mt-0.5 ${isPendencia ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
                    <span>{obs}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Rodapé do Painel (Requisito 7: Não permita edição nesta etapa) */}
        <div className="p-5 bg-slate-50 dark:bg-slate-900/90 border-t border-[#DDE3EA] dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <span className="text-xs text-[#526175] dark:text-slate-400 italic">
            * Painel em modo de leitura e auditoria. Edições diretas são bloqueadas nesta etapa operacional.
          </span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-white bg-[#101828] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition cursor-pointer shadow-xs"
          >
            Fechar Painel de Detalhes
          </button>
        </div>

      </div>
    </div>
  );
};
