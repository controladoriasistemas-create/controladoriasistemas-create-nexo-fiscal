import { LinhaFaturavel } from './types';

export const LINHAS_FATURAVEIS_MOCK: LinhaFaturavel[] = [
  {
    id: 'linha-001',
    cliente: 'Condomínio Solar das Águas',
    codigoGCin: 'CLI-8821',
    cnpj: '18.423.901/0001-44',
    contrato: 'CT-2024/089',
    servico: 'Terceirização de Mão de Obra de Limpeza e Conservação - Turno 12x36',
    tipoServico: 'mão de obra',
    competencia: '07/2026',
    vigenciaInicio: '10/01/2024',
    vigenciaFim: '10/01/2027',
    empresaEmissora: 'Condonal SP',
    municipioEmissor: 'São Paulo - SP',
    valorRecorrente: 120000,
    movimentacaoFixa: 5000,
    movimentacaoEventual: 3000,
    servicoExtra: 8000,
    previstoAjustado: 136000,
    situacao: 'Validado pelo Faturamento',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin',
      ultimaAlteracao: '27/07/2026 14:10',
      usuario: 'Mariana Silva',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [
        {
          id: 'mov-1',
          tipo: 'fixa',
          subtipo: 'acrescimo',
          descricao: 'Aditivo fixo - Reajuste anual conforme convenção coletiva CCT 2026',
          valor: 5000,
          origem: 'GCin - Módulo de Contratos',
          dataRegistro: '15/07/2026'
        },
        {
          id: 'mov-2',
          tipo: 'eventual',
          subtipo: 'acrescimo',
          descricao: 'Acréscimo eventual - Cobertura de plantão feriado estadual (2 colaboradores)',
          valor: 3000,
          origem: 'GCin - Apuração de Ponto e Medição',
          dataRegistro: '22/07/2026'
        }
      ],
      servicosExtrasAplicados: [
        {
          id: 'ext-1',
          descricao: 'Serviço extra validado - Mutirão de limpeza especial de áreas comuns pós-chuvas fortes',
          valor: 8000,
          status: 'Validado',
          origem: 'Solicitação e-mail síndico aprovada em 18/07',
          dataSolicitacao: '18/07/2026'
        }
      ],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-8821-A' },
        { campo: 'Aditivo Fixo', fonte: 'GCin Aditivos', dataSincronizacao: '27/07/2026 08:05', sistemaRef: 'ADIT-2026-09' },
        { campo: 'Acréscimo Eventual', fonte: 'Nexo Medição Operacional', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'MED-7741' },
        { campo: 'Serviço Extra', fonte: 'Gestão de Demandas Eventuais', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'DEM-9912' }
      ],
      observacoesEPendencias: [
        'Conferência contábil e operacional 100% concluída pela analista Mariana Silva.',
        'Aditivo de reajuste sindical anexado à pasta digital do contrato.'
      ]
    }
  },
  {
    id: 'linha-002',
    cliente: 'Edifício Horizonte Azul',
    codigoGCin: 'CLI-4402',
    cnpj: '04.112.550/0001-90',
    contrato: 'CT-2023/142',
    servico: 'Serviços de Vigilância Patrimonial Armada - Posto Principal 24h',
    tipoServico: 'vigilância',
    competencia: '07/2026',
    vigenciaInicio: '15/03/2023',
    vigenciaFim: '15/03/2027',
    empresaEmissora: 'Condonal SP',
    municipioEmissor: 'Campinas - SP',
    valorRecorrente: 150000,
    movimentacaoFixa: -5000,
    movimentacaoEventual: -4000,
    servicoExtra: 0,
    previstoAjustado: 141000,
    situacao: 'Validado pelo Faturamento',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin',
      ultimaAlteracao: '27/07/2026 11:30',
      usuario: 'Carlos Eduardo',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [
        {
          id: 'mov-3',
          tipo: 'fixa',
          subtipo: 'desconto',
          descricao: 'Desconto fixo - Renegociação temporária de margem operacional (acordo comercial)',
          valor: -5000,
          origem: 'GCin - Aditivo Comercial',
          dataRegistro: '01/07/2026'
        },
        {
          id: 'mov-4',
          tipo: 'eventual',
          subtipo: 'glosa',
          descricao: 'Glosa eventual - Posto descoberto das 19h às 07h no dia 12/07 por falta sem cobertura',
          valor: -4000,
          origem: 'Relatório de Ocorrências / Apuração Operacional',
          dataRegistro: '20/07/2026'
        }
      ],
      servicosExtrasAplicados: [],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-4402-V' },
        { campo: 'Desconto Fixo', fonte: 'GCin Comercial', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'DESC-102' },
        { campo: 'Glosa Eventual', fonte: 'Nexo Fiscal - Controle de Faltas', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'GLOSA-404' }
      ],
      observacoesEPendencias: [
        'Glosa validada com o gestor operacional do posto e aceita pelo cliente na pré-fatura.'
      ]
    }
  },
  {
    id: 'linha-003',
    cliente: 'Shopping Parque Central',
    codigoGCin: 'CLI-9901',
    cnpj: '22.880.341/0001-12',
    contrato: 'CT-2025/011',
    servico: 'Monitoramento Eletrônico CFTV e Central de Alarme - Mall 1º e 2º Piso',
    tipoServico: 'CFTV',
    competencia: '07/2026',
    vigenciaInicio: '01/02/2025',
    vigenciaFim: '01/02/2028',
    empresaEmissora: 'Condonal RJ',
    municipioEmissor: 'Rio de Janeiro - RJ',
    valorRecorrente: 95000,
    movimentacaoFixa: 10000,
    movimentacaoEventual: 0,
    servicoExtra: 12000,
    previstoAjustado: 117000,
    situacao: 'Alterado após validação',
    alteradoAposValidacao: true,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin / Aditivos',
      ultimaAlteracao: '27/07/2026 15:45',
      usuario: 'Mariana Silva',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [
        {
          id: 'mov-5',
          tipo: 'fixa',
          subtipo: 'acrescimo',
          descricao: 'Aditivo fixo - Expansão de escopo com inclusão de 8 novas câmeras IP no estacionamento G3',
          valor: 10000,
          origem: 'GCin - Aditivos Contratuais',
          dataRegistro: '26/07/2026'
        }
      ],
      servicosExtrasAplicados: [
        {
          id: 'ext-2',
          descricao: 'Serviço extra validado - Instalação de cabeamento óptico de contingência na central de segurança',
          valor: 12000,
          status: 'Validado',
          origem: 'OS #44910 assinada pela diretoria de operações do Shopping',
          dataSolicitacao: '24/07/2026'
        }
      ],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-9901-C' },
        { campo: 'Aditivo Fixo', fonte: 'GCin Aditivos', dataSincronizacao: '27/07/2026 15:40', sistemaRef: 'ADIT-2026-15' },
        { campo: 'Serviço Extra', fonte: 'Sistema de Ordem de Serviço (OS)', dataSincronizacao: '27/07/2026 15:45', sistemaRef: 'OS-44910' }
      ],
      observacoesEPendencias: [
        'Atenção: Registro alterado após validação inicial do faturamento devido à inclusão urgente da OS de fibra óptica no dia 27/07 às 15:45.',
        'Requer nova assinatura/conferência antes da liberação do lote de notas.'
      ]
    }
  },
  {
    id: 'linha-004',
    cliente: 'Centro Empresarial Torre Sul',
    codigoGCin: 'CLI-1029',
    cnpj: '11.002.843/0001-55',
    contrato: 'CT-2022/301',
    servico: 'Recepção e Portaria Bilingue - Hall de Entrada Torre Sul e Norte',
    tipoServico: 'portaria',
    competencia: '07/2026',
    vigenciaInicio: '01/06/2022',
    vigenciaFim: '01/06/2027',
    empresaEmissora: 'Condonal SP',
    municipioEmissor: 'São Paulo - SP',
    valorRecorrente: 110000,
    movimentacaoFixa: 0,
    movimentacaoEventual: 9000,
    servicoExtra: 0,
    previstoAjustado: 119000,
    situacao: 'Validado pelo Faturamento',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin',
      ultimaAlteracao: '26/07/2026 17:00',
      usuario: 'Renata Costa',
      versaoMapa: '2026.07.rev3',
    },
    detalhes: {
      movimentacoesAplicadas: [
        {
          id: 'mov-6',
          tipo: 'eventual',
          subtipo: 'acrescimo',
          descricao: 'Acréscimo eventual - Cobertura de férias de 2 porteiros recepcionistas (período integral)',
          valor: 9000,
          origem: 'Escala Operacional e Ponto GCin',
          dataRegistro: '25/07/2026'
        }
      ],
      servicosExtrasAplicados: [],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-1029-P' },
        { campo: 'Acréscimo Eventual', fonte: 'Nexo Medição Operacional', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'MED-8812' }
      ],
      observacoesEPendencias: [
        'Escala de cobertura de férias conferida pelo coordenador operacional e autorizada pela administração do edifício.'
      ]
    }
  },
  {
    id: 'linha-005',
    cliente: 'Hospital São Lucas',
    codigoGCin: 'CLI-5510',
    cnpj: '60.332.110/0001-08',
    contrato: 'CT-2024/210',
    servico: 'Limpeza Hospitalar Especializada - UTI e Ala de Emergência',
    tipoServico: 'mão de obra',
    competencia: '07/2026',
    vigenciaInicio: '01/09/2024',
    vigenciaFim: '01/09/2027',
    empresaEmissora: 'Condonal MG',
    municipioEmissor: 'Belo Horizonte - MG',
    valorRecorrente: 85000,
    movimentacaoFixa: 0,
    movimentacaoEventual: -4000,
    servicoExtra: 6000,
    previstoAjustado: 87000,
    situacao: 'Com pendência',
    alteradoAposValidacao: false,
    comPendencia: true,
    auditoria: {
      origemPrincipal: 'GCin / Pendência',
      ultimaAlteracao: '27/07/2026 13:10',
      usuario: 'Mariana Silva',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [
        {
          id: 'mov-7',
          tipo: 'eventual',
          subtipo: 'glosa',
          descricao: 'Glosa eventual - Atraso na justificativa de ponto biométrico no dia 05/07 (escala noturna)',
          valor: -4000,
          origem: 'Apuração Operacional Hospitalar',
          dataRegistro: '21/07/2026'
        }
      ],
      servicosExtrasAplicados: [
        {
          id: 'ext-3',
          descricao: 'Serviço extra validado - Higienização terminal de emergência na Ala Oeste após reforma estrutural',
          valor: 6000,
          status: 'Validado',
          origem: 'Ordem de Serviço Hospitalar #8812',
          dataSolicitacao: '15/07/2026'
        }
      ],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-5510-H' },
        { campo: 'Glosa Eventual', fonte: 'Nexo Fiscal - Controle Ponto', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'GLOSA-509' },
        { campo: 'Serviço Extra', fonte: 'Sistema OS Hospitalar', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'OS-8812' }
      ],
      observacoesEPendencias: [
        'PENDÊNCIA DE CADASTRO: Código do posto da nova Ala Oeste aguardando vínculo com o município tributário no GCin.',
        'A emissão da nota fiscal desta linha permanece travada até regularização cadastral no módulo fiscal.'
      ]
    }
  },
  {
    id: 'linha-006',
    cliente: 'Residencial Jardim Europa',
    codigoGCin: 'CLI-3318',
    cnpj: '08.991.220/0001-77',
    contrato: 'CT-2023/045',
    servico: 'Vigilância Desarmada e Ronda Perimetral Noturna - Condomínio Horizontal',
    tipoServico: 'vigilância',
    competencia: '07/2026',
    vigenciaInicio: '30/08/2023',
    vigenciaFim: '30/08/2026',
    vigenciaProximaFim: true,
    empresaEmissora: 'Condonal Sul',
    municipioEmissor: 'Curitiba - PR',
    valorRecorrente: 60000,
    movimentacaoFixa: 0,
    movimentacaoEventual: 0,
    servicoExtra: 0,
    previstoAjustado: 60000,
    situacao: 'Em preparação',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin',
      ultimaAlteracao: '25/07/2026 09:00',
      usuario: 'Lucas Mendes',
      versaoMapa: '2026.07.rev2',
    },
    detalhes: {
      movimentacoesAplicadas: [],
      servicosExtrasAplicados: [],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-3318-V' }
      ],
      observacoesEPendencias: [
        'ALERTA DE VIGÊNCIA: O contrato encerra em 30/08/2026 (próximo do fim). Verificado com o setor comercial que a renovação está em andamento (Aditivo #2026/110 em assinatura).',
        'Faturamento mantido na base normal nesta competência.'
      ]
    }
  },
  {
    id: 'linha-007',
    cliente: 'Condomínio Green Park',
    codigoGCin: 'CLI-7704',
    cnpj: '14.550.881/0001-33',
    contrato: 'CT-2024/118',
    servico: 'Serviços Portaria e Controle de Acesso de Pedestres e Veículos',
    tipoServico: 'portaria',
    competencia: '07/2026',
    vigenciaInicio: '15/04/2024',
    vigenciaFim: '15/04/2027',
    empresaEmissora: 'Condonal SP',
    municipioEmissor: 'São Paulo - SP',
    valorRecorrente: 70000,
    movimentacaoFixa: 0,
    movimentacaoEventual: 0,
    servicoExtra: 5000,
    previstoAjustado: 75000,
    situacao: 'Aguardando análise',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin / e-mail',
      ultimaAlteracao: '26/07/2026 16:20',
      usuario: 'Mariana Silva',
      versaoMapa: '2026.07.rev3',
    },
    detalhes: {
      movimentacoesAplicadas: [],
      servicosExtrasAplicados: [
        {
          id: 'ext-4',
          descricao: 'Serviço extra validado - Disponibilização de 4 controladores de acesso extras para assembleia geral extraordinária',
          valor: 5000,
          status: 'Validado',
          origem: 'Aprovação por e-mail da administradora do condomínio',
          dataSolicitacao: '10/07/2026'
        }
      ],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-7704-P' },
        { campo: 'Serviço Extra', fonte: 'Análise de Demandas / E-mail', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'DEM-7019' }
      ],
      observacoesEPendencias: [
        'Aguardando conferência final da tributação de ISS no município de São Paulo pela analista responsável.'
      ]
    }
  },
  {
    id: 'linha-008',
    cliente: 'Logística Alpha Cargo',
    codigoGCin: 'CLI-6612',
    cnpj: '31.440.990/0001-60',
    contrato: 'CT-2025/088',
    servico: 'Monitoramento Perimetral com Câmeras Térmicas e Controle Biométrico de Docas',
    tipoServico: 'CFTV',
    competencia: '07/2026',
    vigenciaInicio: '01/05/2025',
    vigenciaFim: '01/05/2028',
    empresaEmissora: 'Condonal SP',
    municipioEmissor: 'Campinas - SP',
    valorRecorrente: 50000,
    movimentacaoFixa: 0,
    movimentacaoEventual: 0,
    servicoExtra: 5000,
    previstoAjustado: 55000,
    situacao: 'Fechado para emissão',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin',
      ultimaAlteracao: '27/07/2026 10:00',
      usuario: 'Mariana Silva',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [],
      servicosExtrasAplicados: [
        {
          id: 'ext-5',
          descricao: 'Serviço extra validado - Manutenção preventiva corretiva e limpeza de sensores no rack principal do armazém 3',
          valor: 5000,
          status: 'Validado',
          origem: 'Chamado técnico #9910 validado pelo gerente de logística',
          dataSolicitacao: '12/07/2026'
        }
      ],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-6612-C' },
        { campo: 'Serviço Extra', fonte: 'Módulo de Chamados Técnicos', dataSincronizacao: '27/07/2026 08:15', sistemaRef: 'CHAM-9910' }
      ],
      observacoesEPendencias: [
        'Linha 100% aprovada e travada no lote de emissão da empresa Condonal SP em Campinas.'
      ]
    }
  },
  {
    id: 'linha-009',
    cliente: 'Clube de Campo Vista Alegre',
    codigoGCin: 'CLI-2209',
    cnpj: '48.110.332/0001-85',
    contrato: 'CT-2021/019',
    servico: 'Gestão Administrativa de Condomínio e Apoio Operacional de Secretaria',
    tipoServico: 'administração',
    competencia: '07/2026',
    vigenciaInicio: '15/08/2021',
    vigenciaFim: '15/08/2026',
    vigenciaProximaFim: true,
    empresaEmissora: 'Condonal SP',
    municipioEmissor: 'São Paulo - SP',
    valorRecorrente: 45000,
    movimentacaoFixa: 0,
    movimentacaoEventual: 0,
    servicoExtra: 0,
    previstoAjustado: 45000,
    situacao: 'Reaberto',
    alteradoAposValidacao: false,
    comPendencia: false,
    auditoria: {
      origemPrincipal: 'GCin',
      ultimaAlteracao: '27/07/2026 16:10',
      usuario: 'Mariana Silva',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [],
      servicosExtrasAplicados: [],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-2209-A' }
      ],
      observacoesEPendencias: [
        'ALERTA DE VIGÊNCIA: Contrato com término previsto em 15/08/2026.',
        'SITUAÇÃO REABERTA: Registro reaberto pela supervisão de Faturamento para conferência do código de retenção na fonte solicitado pela diretoria do Clube.'
      ]
    }
  },
  {
    id: 'linha-010',
    cliente: 'Instituto Educacional Saber',
    codigoGCin: 'CLI-1190',
    cnpj: '03.770.190/0001-21',
    contrato: 'CT-2024/005',
    servico: 'Serviços de Administração Condominial e Apoio ao Facilities Escolar',
    tipoServico: 'administração',
    competencia: '07/2026',
    vigenciaInicio: '01/02/2024',
    vigenciaFim: '01/02/2027',
    empresaEmissora: 'Condonal RJ',
    municipioEmissor: 'Rio de Janeiro - RJ',
    valorRecorrente: 65000,
    movimentacaoFixa: 0,
    movimentacaoEventual: 0,
    servicoExtra: 0,
    previstoAjustado: 65000,
    situacao: 'Com pendência',
    alteradoAposValidacao: false,
    comPendencia: true,
    auditoria: {
      origemPrincipal: 'GCin / Pendência',
      ultimaAlteracao: '27/07/2026 14:00',
      usuario: 'Roberto Alves',
      versaoMapa: '2026.07.rev4',
    },
    detalhes: {
      movimentacoesAplicadas: [],
      servicosExtrasAplicados: [],
      origemInformacoes: [
        { campo: 'Valor Recorrente', fonte: 'GCin Contratos v4.2', dataSincronizacao: '27/07/2026 08:00', sistemaRef: 'CONTR-1190-A' }
      ],
      observacoesEPendencias: [
        'PENDÊNCIA DE CADASTRO: CNPJ filial recém-transferido sem inscrição municipal atualizada no cadastro tributário do Nexo Fiscal.',
        'Aguardando retorno do setor fiscal da Condonal RJ para liberar a emissão.'
      ]
    }
  }
];
