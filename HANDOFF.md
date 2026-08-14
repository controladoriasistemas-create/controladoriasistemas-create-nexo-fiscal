# Nexo Fiscal — Handoff técnico e funcional

**Data de corte:** 14/08/2026  
**Origem:** continuidade do trabalho iniciado com Claude e desenvolvido localmente com Codex  
**Destino:** OpenCode AI  
**Repositório:** `https://github.com/controladoriasistemas-create/controladoriasistemas-create-nexo-fiscal.git`  
**Branch local atual:** `main`

Este documento descreve o estado observado do projeto. Ele diferencia explicitamente código existente, funcionalidade testada, estado conhecido do banco e trabalho apenas projetado. Não interpretar migrations locais como prova de que foram aplicadas no Supabase.

## 1. Objetivo atual do produto

O Nexo Fiscal é um sistema interno do Grupo Condonal para:

1. manter a base real de clientes, contratos e empresas emissoras;
2. consultar e centralizar NFS-e já emitidas — o Nexo **não emite NFS-e** nesta fase;
3. separar data de emissão, competência fiscal e competência real do serviço;
4. registrar alterações contratuais com histórico, sem sobrescrever o passado;
5. calcular o faturamento esperado por contrato/competência;
6. confrontar contrato esperado × NFS-e emitida × movimentações contratuais;
7. gerar divergências, trilha de auditoria e visão gerencial.

Diretrizes de negócio confirmadas pelo usuário:

- “Mapa de Faturamento” deve ser removido.
- Integração com GCIn está suspensa por instabilidade e não deve ser tratada como fonte atual.
- Clientes e contratos são originados da planilha orçamentária/SharePoint.
- Modalidades de faturamento: NFS-e, recibo, cortesia e extra; a classificação definitiva de recibo/cortesia/extra ainda precisa ser consolidada.
- Validação fiscal considera CNPJ ou CPF.
- Campo `EMPRESA` da planilha significa a empresa do Grupo responsável pela NF ou recibo.
- Tipos principais de prestação: `ADM`, `LMO`, `VIG`.
- “Vigência” da planilha representa o ano do valor/reajuste (ex.: 2025 ainda sem CCT 2026; 2026 já reajustado), não a data final do contrato.
- Vencimento é o dia mensal da cobrança.
- Linhas repetidas do mesmo cliente podem representar contratos diferentes; diferenciar por serviço, cidade, empresa emissora e demais campos.
- Movimentações contratuais incluem alta, baixa e aditamento (quadro, renegociação, intrajornada, insumos etc.) e devem explicar o valor esperado.
- A liderança deverá visualizar os efeitos das movimentações no faturamento e nas NFs.

## 2. Stack e execução

- React 19, TypeScript, Vite, Tailwind CSS.
- Supabase: Postgres, Auth e RLS.
- Parser XML: `fast-xml-parser@5.3.5` fixado.
- Gerenciador atualmente usado nos testes: `pnpm`.
- Projeto Supabase conhecido: `mamrpsfttbrnzztnnagy`.
- URL pública do projeto: `https://mamrpsfttbrnzztnnagy.supabase.co`.
- Variáveis públicas do front-end ficam em `.env.local` (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`). Não versionar segredos.

Comandos validados em 14/08/2026:

```bash
pnpm install
pnpm run lint
pnpm run test:nfse
pnpm run test:nfse:nacional
pnpm run build
pnpm run dev
```

Resultado do corte:

- `tsc --noEmit`: passou;
- parser ABRASF 2.04: passou;
- parser NFS-e Nacional/ADN: passou;
- build Vite: passou;
- alerta: bundle JS com aproximadamente 1,2 MB antes de gzip; precisa de code splitting, mas não bloqueia o build.

## 3. Estado do Git — crítico

O repositório local está em `main`, com grande quantidade de alterações **não commitadas**. O último commit observado é:

```text
5b54298 feat: implement Supabase persistence for entities
```

Há modificações, exclusões e arquivos novos desde esse commit, incluindo migrations 0005–0012, remoção de mocks/Mapa, importação real, conectores NFS-e e mudanças de UI. Antes de qualquer `pull`, reset, checkout ou merge:

1. executar `git status --short`;
2. revisar o diff completo;
3. preservar as alterações locais;
4. criar uma branch de segurança e commits coerentes.

Não executar `git reset --hard` nem descartar arquivos. O código relevante ainda não está representado no histórico remoto.

## 4. Dados reais conhecidos

Última validação direta realizada durante o desenvolvimento:

- 455 clientes cadastrados;
- 516 contratos cadastrados;
- 11 empresas emissoras com CNPJ;
- 0 notas fiscais reais em `notas_fiscais`;
- dados fictícios principais removidos da aplicação.

Essas contagens devem ser reconfirmadas no banco. A conexão MCP ficou instável posteriormente e não deve ser usada como prova de estado atual.

Origem da importação:

```text
Planilhão Orçamentário - Detalhamento das Planilhas de Custos - Contratos Gerais do Grupo - 08_2026 - BASE DE DADOS.xlsx
```

A planilha contém dados corporativos e pessoais. Não copiar para o repositório, logs, issues ou prompts públicos. O SharePoint será a fonte futura de atualizações, mas a integração ainda não foi configurada.

Empresas emissoras cadastradas a partir de dados fornecidos pelo usuário:

- CONDONAL 20 — 00.227.226/0001-20
- VITAM 26 — 36.480.428/0001-26
- CONDO 69 — 01.994.040/0001-69
- CONDO 04 — 21.549.002/0001-04
- CONDOS 33 — 24.334.668/0001-33
- RPL — 16.697.776/0001-42
- SINGULAR - ES — 16.707.848/0003-57
- VITAM 68 — 35.229.374/0001-68
- VITAM 59 — 57.910.954/0001-59
- VITAM 91 — 37.764.790/0001-91
- VITORIAGATTI — 12.094.349/0001-19

## 5. O que está implementado e validado

### Aplicação

- Login via Supabase Auth e perfis de acesso já existem no código.
- Repositórios de leitura/escrita Supabase existem em `src/data/`.
- Clientes, contratos e empresas reais aparecem na interface quando o Supabase está configurado.
- Competência padrão da tela principal e de Notas Fiscais foi alterada para `08/2026`.
- Tela “Notas Fiscais” foi reformulada como consulta/controle de documentos já emitidos.
- Ações principais de emissão e menu “Mapa de Faturamento” foram removidos.
- Mocks principais foram excluídos.
- A prévia local em `http://127.0.0.1:3001` foi verificada visualmente: clientes e empresas aparecem; competência 08/2026 aparece; resultado de NFs é zero.

### Competências fiscais

Migration `0010_competencias_e_apropriacoes_nf.sql` foi criada e sua aplicação no Supabase foi confirmada durante o trabalho. Ela adiciona:

- `competencia_fiscal`;
- `competencia_servico`;
- `competencia_controle`;
- `competencia_revisao_pendente`;
- `fonte_dados`, `identificador_fonte`, `capturado_em`;
- tabela `apropriacoes_notas_fiscais`;
- índices e políticas relacionadas.

Regra: competência do serviço não pode ser inferida automaticamente apenas pela emissão. Uma NF emitida em agosto pode pertencer a julho ou ser apropriada entre competências.

### Parsers e conectores NFS-e

Arquivos implementados:

```text
src/backend/nfse/types.ts
src/backend/nfse/vilaVelha.ts
src/backend/nfse/vitoria.ts
src/backend/nfse/xmlAbrasf.ts
src/backend/nfse/xmlNacional.ts
src/backend/nfse/transporteMtlsNode.ts
scripts/test-nfse-parser.ts
scripts/test-nfse-nacional.ts
scripts/capturar-nfse-vitoria.ts
```

- Vila Velha: envelope SOAP ABRASF 2.04 e parser testado apenas com fixture sintética.
- Vitória: conector para distribuição de DF-e do ADN por NSU e `cnpjConsulta`, parser nacional e transporte mTLS A1.
- Nenhum conector fez uma captura real, pois não há certificado digital disponível.
- O script de Vitória não deve ser considerado pronto para produção sem teste real de resposta da API, revisão de cursor, eventos/cancelamentos, rate limit e transação de persistência.

## 6. O que existe apenas como esqueleto ou não foi validado

- `supabase/functions/sync-gcin`: placeholder; integração suspensa.
- `supabase/functions/sync-email`: placeholder.
- `supabase/functions/sync-nfse`: placeholder antigo; não utiliza o conector Node implementado.
- `supabase/functions/processar-conciliacao`: não confirmado como job real em produção.
- Nenhuma Edge Function teve deploy confirmado.
- Captura automática de Vitória/Vila Velha não está operacional.
- Não existe certificado A1/e-CNPJ para autenticar a API.
- Credenciais de usuário/senha disponíveis são do painel ISISS; elas não autenticam a API mTLS do ADN.
- Importação manual de XML/ZIP/Excel pelo front-end ainda não existe.
- Integração SharePoint ainda não existe.
- Modelo de movimentações/versões contratuais existe como migration, mas não está conectado a um fluxo completo da UI e do motor.
- Não há NFs reais para validar conciliação de ponta a ponta.

## 7. Situação real das migrations

Arquivos locais:

```text
0001_init.sql
0002_staging_linhas_perfis.sql
0003_regras_acesso_perfil.sql
0004_perfil_admin.sql
0005_modalidade_faturamento_cliente.sql
0006_correcao_seguranca_rls.sql
0007_indices_relacionamentos.sql
0008_importacao_base_contratos.sql
0009_cnpj_empresas_emissoras.sql
0010_competencias_e_apropriacoes_nf.sql
0011_movimentacoes_versoes_valores_esperados.sql
0012_integracao_portais_nfse.sql
```

Estado conhecido:

- 0001–0005: banco possui os efeitos principais, mas há divergência histórica entre nomes dos arquivos iniciais e schema real.
- 0006–0009: foram criadas para corrigir RLS/índices e importar a base real; os dados resultantes foram observados no sistema. Revalidar migrations remotas.
- 0010: aplicação confirmada.
- 0011: arquivo local; **aplicação no Supabase não confirmada**.
- 0012: arquivo local; **não aplicada/confirmada**.

Não rodar 0001–0012 cegamente em produção. Primeiro comparar `information_schema`, `pg_policies`, constraints, índices e histórico remoto. Há divergência conhecida, por exemplo, entre `clientes_tomadores` no SQL inicial e `clientes` no banco/código atual; também entre `movimentacoes_mensais` e `movimentacoes`.

## 8. Alertas técnicos e de segurança para auditoria

1. `.mcp.json` está configurado como `read_only=true`; isso explica limitações de escrita, mas não substitui auditoria do banco.
2. Nunca expor `SUPABASE_SERVICE_ROLE_KEY` em variável `VITE_*`, bundle do navegador ou Git.
3. `.env*` está ignorado, exceto `.env.example`; `.nexo-secure/` também está ignorado.
4. `scripts/capturar-nfse-vitoria.ts` exige service role local e certificado PFX/senha. Antes de uso real, revisar armazenamento de segredo, privilégios, logs, atomicidade e tratamento de falha parcial.
5. O script guarda XML bruto em `.nexo-secure/nfse-vitoria`. Avaliar LGPD, criptografia em repouso, retenção, backup e controle de acesso do Windows.
6. A migration 0012 propõe XML bruto em schema privado `nexo_integracao`; confirmar se o mecanismo de backend consegue gravar nesse schema sem expô-lo à Data API.
7. Auditar todas as políticas RLS. Migrations antigas podem conter políticas permissivas `USING (true)` que se combinam por `OR` e anulam restrições posteriores.
8. `public.meu_perfil()` usa `SECURITY DEFINER`; 0006 fixa `search_path` e revoga `PUBLIC/anon`, mas confirmar estado real e grants.
9. Verificar se cada tabela exposta em `public` tem RLS habilitado e políticas mínimas por operação.
10. A UI contém ações locais que podem parecer persistentes; revisar cada handler para garantir escrita real e tratamento de erro.
11. Não registrar e-mail/senha do ISISS, certificado, senha do PFX, service role, XML ou CNPJ/CPF em logs públicos.
12. Rodar auditoria de dependências. Há `bun.lock` e `pnpm-lock.yaml`; escolher um único gerenciador e remover ambiguidade após revisão.
13. Bundle grande: introduzir lazy loading/code splitting.

## 9. Inconsistências visíveis que ainda precisam de limpeza

Embora GCIn tenha sido suspenso e o Nexo não emita notas, ainda existem textos/estados herdados no código:

- referências a “Origem GCIn”, “Sincronizar GCIn” e “dados oficiais GCIn” em `ClientesContratosView` e detalhes;
- estados `liberado para emissão`, `Pendente de emissão`, `Aguardando emissão` nos tipos e telas;
- comparativos rotulados `GCIn × Portal`;
- fallbacks de `07/2026` em `AnalisesView`, `ConciliacaoView`, `ConciliacaoFiltros` e `NFModal`;
- `SETUP.md` ainda afirma que o front usa mocks e apresenta uma ordem de projeto superada;
- `NFModal.tsx` ainda existe, embora o produto atual não deva emitir NFs;
- alguns textos apresentam problema histórico de encoding quando lidos no terminal (`Ã£`, `Ã§`); confirmar encoding UTF-8 real antes de regravar em massa.

Esses itens não significam necessariamente que toda a lógica deve ser apagada. Estados “previsto/aguardando captura” podem continuar úteis, mas a nomenclatura deve refletir controle e captura, não emissão pelo Nexo.

## 10. Integração NFS-e — decisão e bloqueio atual

### Vitória

Para fatos geradores desde 01/01/2026, Vitória adotou o Sistema Nacional NFS-e. A fonte correta é o ADN, endpoint de contribuintes/distribuição por NSU, com certificado ICP-Brasil.

Bloqueio: o Grupo não disponibilizou certificado A1. Existem logins do ISISS, mas usuário/senha não substituem o certificado mTLS da API.

Caminhos possíveis:

1. curto prazo: login manual no ISISS/Portal Nacional e exportação XML/ZIP/Excel;
2. implementar importação em lote no Nexo;
3. avaliar automação de navegador apenas como solução temporária, respeitando termos, sessão e CAPTCHA;
4. longo prazo: adquirir/obter e-CNPJ A1 PFX/P12 por raiz de CNPJ e habilitar API ADN.

### Vila Velha

Endpoint SOAP ABRASF 2.04 identificado:

```text
https://tributacao.vilavelha.es.gov.br/tbw/services/Abrasf24
```

Também requer autenticação/certificado. Não houve teste real.

## 11. Roadmap recomendado

### Fase 0 — preservar e reconciliar

1. Criar branch e commits do estado local atual.
2. Atualizar `SETUP.md` ou substituí-lo por documentação condizente.
3. Fazer introspecção do Supabase e gerar mapa “schema real × migrations”.
4. Confirmar contagens e integridade dos 455 clientes/516 contratos/11 empresas.
5. Rodar advisors de segurança e performance do Supabase.

### Fase 1 — fechar base cadastral

1. Validar duplicidades aparentes de clientes e contratos distintos.
2. Confirmar CPF/CNPJ, modalidade fiscal e empresa emissora.
3. Remover linguagem operacional de GCIn da UI atual.
4. Implementar sincronização controlada via SharePoint/Excel com staging, validação, preview e aplicação idempotente.
5. Nunca apagar automaticamente contratos ausentes da planilha; gerar evento de possível baixa para revisão.

### Fase 2 — entrada real de NFS-e sem certificado

1. Criar importação de XML/ZIP do Portal Nacional e XML ABRASF.
2. Criar alternativa CSV/XLSX com validação e relatório de rejeições.
3. Identificar empresa emissora e cliente por documento fiscal.
4. Manter XML bruto protegido e hash para deduplicação.
5. Registrar lote, origem, data, novos/duplicados/revisão/erro.
6. Tratar cancelamento e substituição como eventos, não como exclusão.

### Fase 3 — movimentações contratuais

1. Revisar/aplicar 0011 em ambiente controlado.
2. Implementar alta, baixa, aditamento e componentes de valor.
3. Criar versões contratuais imutáveis e valor esperado por competência.
4. Conectar UI, aprovação e trilha de auditoria.
5. Consumir planilhas SharePoint após acesso ao Microsoft Graph/SharePoint ser autorizado.

### Fase 4 — conciliação

1. Contrato/versão vigente → valor esperado.
2. NFS-e capturada → valor emitido e competência declarada.
3. Confrontar por cliente, empresa, serviço, cidade e contrato.
4. Exibir divergência financeira e causa provável.
5. Regras precisam ser validadas com o negócio; tolerância de R$ 0,01 do motor atual é apenas ponto de partida.

### Fase 5 — automação

1. Obter certificados A1 e-CNPJ aplicáveis.
2. Testar ADN em homologação/produção restrita.
3. Criar worker/backend seguro; não executar mTLS no navegador.
4. Persistir cursor NSU por CNPJ, com retentativa e idempotência.
5. Agendar captura e monitorar falhas.

## 12. Critérios de aceite mínimos

- Nenhum dado mock aparece como real.
- Uma importação repetida não duplica clientes, contratos ou NFs.
- NF emitida em agosto com serviço de julho fica com emissão/fiscal e serviço separados.
- Cancelamento/substituição preserva histórico.
- Cliente não localizado gera pendência, não cadastro automático silencioso.
- Contrato ambíguo gera revisão manual.
- Usuário liderança é somente leitura.
- Segredos nunca chegam ao front-end.
- Toda mutação relevante gera evento de auditoria.
- Teste deve cobrir parser, normalização, deduplicação, RLS e conciliação ponta a ponta.

## 13. Arquivos-chave

```text
src/App.tsx                              composição e estado principal
src/types.ts                            tipos de domínio atuais
src/data/supabaseRepository.ts          leitura Supabase → app
src/data/supabaseWriteRepository.ts     escrita app → Supabase
src/backend/conciliacaoEngine.ts        motor v1 de conciliação
src/backend/nfse/                       conectores/parsers NFS-e
scripts/capturar-nfse-vitoria.ts        executor local experimental ADN
supabase/migrations/                    migrations locais; não presumir aplicadas
supabase/functions/                     funções majoritariamente esqueleto
SETUP.md                                documento antigo/desatualizado
HANDOFF.md                              este documento
```

## 14. Perguntas de negócio ainda abertas

1. Quais empresas emissoras concentram as NFs de Vitória?
2. O ISISS permite exportação em lote XML/CSV para 2026?
3. Recibo, cortesia e extra serão atributos do cliente, do contrato ou do faturamento por competência?
4. Quem aprova altas, baixas e aditamentos?
5. Qual é a regra de vigência quando o aditamento é retroativo?
6. Como ratear uma NF que cobre mais de uma competência/contrato?
7. Qual tolerância financeira e percentual para divergência?
8. Quais perfis podem ver XML, CNPJ/CPF e dados financeiros detalhados?
9. Qual política de retenção e backup dos documentos fiscais?

## 15. Orientação ao próximo agente

Não começar por uma reescrita. Primeiro preservar o worktree, auditar o schema real, corrigir documentação e escolher a primeira fonte de NFs possível sem certificado. O próximo incremento de maior valor é a **importação segura e idempotente de XML/ZIP/Excel**, pois desbloqueia dados reais e permite validar todo o restante do Nexo antes da automação com certificado.

## 16. Inventário de repositórios, ambientes e conexões

### 16.1 Repositório Git remoto

Existe um único repositório Git confirmado:

```text
GitHub: https://github.com/controladoriasistemas-create/controladoriasistemas-create-nexo-fiscal.git
Remote local: origin
Branch local atual: main
Último commit observado: 5b54298 feat: implement Supabase persistence for entities
```

O repositório estava público durante o desenvolvimento. Confirmar a visibilidade atual no GitHub antes de compartilhar informações. Não há segundo repositório de backend confirmado: front-end, migrations, scripts e Edge Functions estão no mesmo repositório.

**Atenção:** o conteúdo remoto não representa necessariamente o estado mais recente, porque o worktree local possui muitas alterações não commitadas. A pasta local é a fonte mais completa no momento do handoff.

### 16.2 Repositório/pasta local principal

```text
C:\Users\caio.amaral\OneDrive - Condonal Comercio e Servicos Ltda\Documentos\ChatGPT\Nexo Fiscal - Controle de Emissões e Faturamento dos Clientes Condonal
```

Essa pasta está dentro do OneDrive corporativo e contém:

- aplicação React/Vite;
- migrations Supabase;
- Edge Functions;
- scripts de teste/captura;
- `.env.local` com configuração local — não abrir em logs nem versionar;
- `HANDOFF.md`;
- alterações Git ainda não commitadas.

Não confundir sincronização do OneDrive com versionamento Git. Antes de mover a pasta, verificar sincronização e criar backup.

### 16.3 Prévia local

Durante os testes foi utilizada uma cópia temporária servida em:

```text
URL: http://127.0.0.1:3001/
Pasta temporária: C:\Users\caio.amaral\AppData\Local\Temp\nexo-fiscal-clean
```

Essa pasta temporária **não é repositório nem fonte da verdade**. Foi atualizada por cópia de `src` para testes visuais. Pode desaparecer após limpeza do Windows. O servidor respondeu durante a sessão, mas não deve ser considerado serviço implantado.

O script padrão do projeto sobe em outra porta:

```text
pnpm run dev
Vite: http://localhost:3000/
```

### 16.4 Supabase

```text
Project ref: mamrpsfttbrnzztnnagy
Project URL: https://mamrpsfttbrnzztnnagy.supabase.co
Dashboard: https://supabase.com/dashboard/project/mamrpsfttbrnzztnnagy
Região informada no handoff anterior: sa-east-1 (São Paulo)
```

Serviços usados/preparados:

- Postgres;
- Supabase Auth;
- Row Level Security;
- Data API via `@supabase/supabase-js`;
- Edge Functions locais em `supabase/functions/`, sem deploy confirmado.

Cliente do front-end:

```text
src/lib/supabaseClient.ts
```

Variáveis esperadas no navegador:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

Essas variáveis podem ficar no front-end porque são a URL e a chave pública/anon, desde que o RLS esteja correto. A segurança dos dados depende das políticas do banco.

Variáveis de backend experimental:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

`SUPABASE_SERVICE_ROLE_KEY` é segredo administrativo e nunca pode aparecer em `VITE_*`, GitHub, Vercel público, prints, logs ou navegador. No corte do handoff, não havia confirmação de que ela estivesse configurada localmente.

### 16.5 MCP Supabase

Configuração local:

```text
Arquivo: .mcp.json
Servidor: https://mcp.supabase.com/mcp?project_ref=mamrpsfttbrnzztnnagy&read_only=true
Modo declarado: somente leitura
Autenticação: OAuth do Supabase/Codex, realizada pelo usuário durante a sessão
```

O MCP chegou a funcionar, mas posteriormente uma chamada retornou ferramenta desconhecida. Portanto, o próximo agente deve testar a conexão em vez de presumir que está ativa. O arquivo não contém token, porém revela o identificador do projeto.

### 16.6 Arquivos de ambiente

Arquivos observados:

```text
.env.local     configuração real local; ignorada pelo Git
.env.example   modelo sem valores secretos; versionável
.gitignore     ignora .env* e .nexo-secure/
```

Nomes atualmente previstos em `.env.example`:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
NFSE_CERT_PFX_PATH
NFSE_CERT_PASSWORD
NFSE_CNPJS
NFSE_COMPETENCIA
```

O `.env.local` existente possui pelo menos os nomes públicos `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Os valores não são reproduzidos neste documento por segurança.

### 16.7 Fonte SharePoint/Excel

Planilha local fornecida pelo usuário:

```text
C:\Users\caio.amaral\OneDrive - Condonal Comercio e Servicos Ltda\Área de Trabalho\Planilhão Orçamentário - Detalhamento das Planilhas de Custos - Contratos Gerais do Grupo - 08_2026 - BASE DE DADOS.xlsx
```

Link SharePoint informado:

```text
https://grupocondonal.sharepoint.com/:x:/s/CONTROLADORIA/IQDj07biEDTBR7XzH_dK8UB9AWAOv-WLQEFwgBCeegiYaDQ?e=s3KVlV
```

Situação:

- a versão local foi usada para estruturar/importar clientes e contratos;
- o link aponta para planilha da equipe CONTROLADORIA;
- não existe conector SharePoint/Microsoft Graph implementado;
- não há client ID, tenant ID, secret ou consentimento Microsoft registrado no projeto;
- o link compartilhado não deve ser tratado como API estável;
- não há confirmação de sincronização automática entre a planilha local fornecida e a versão web.

### 16.8 Prefeitura de Vitória / Sistema Nacional NFS-e

Situação normativa/técnica identificada:

- Vitória adotou o Sistema Nacional para fatos geradores desde 01/01/2026;
- sistema municipal/ISISS permanece relevante para declarações e recolhimento;
- usuário informou possuir e-mail/senha do ISISS;
- não existe certificado digital A1 disponível;
- e-mail/senha do ISISS não autenticam a API mTLS do ADN.

Portais e endpoints:

```text
ISISS/portal municipal histórico: https://nfse.vitoria.es.gov.br/
Portal Nacional contribuinte: https://www.nfse.gov.br/EmissorNacional/
API ADN contribuintes: https://adn.nfse.gov.br/contribuintes/DFe/{NSU}
Consulta de filial/estabelecimento: ?cnpjConsulta={CNPJ}
Swagger produção: https://adn.nfse.gov.br/contribuintes/docs/index.html
Swagger produção restrita: https://adn.producaorestrita.nfse.gov.br/contribuintes/docs/index.html
```

Código preparado:

```text
src/backend/nfse/vitoria.ts
src/backend/nfse/xmlNacional.ts
src/backend/nfse/transporteMtlsNode.ts
scripts/capturar-nfse-vitoria.ts
```

Credenciais/conexão:

- usuário/senha ISISS: existem sob controle do usuário, não armazenados no projeto;
- certificado A1/e-CNPJ PFX/P12: inexistente/não disponível;
- senha do certificado: inexistente;
- captura real via API: não realizada;
- XML real: não fornecido.

### 16.9 Prefeitura de Vila Velha

```text
WSDL: https://tributacao.vilavelha.es.gov.br/tbw/services/Abrasf24?wsdl
Endpoint SOAP: https://tributacao.vilavelha.es.gov.br/tbw/services/Abrasf24
Padrão preparado: ABRASF 2.04
```

Código:

```text
src/backend/nfse/vilaVelha.ts
src/backend/nfse/xmlAbrasf.ts
```

Situação:

- parser passou com fixture sintética;
- nenhuma chamada autenticada real;
- certificado/credencial de webservice não disponível;
- integração não operacional.

### 16.10 GCIn

```text
Status de negócio: suspenso por instabilidade e falta de confiança na fonte
Credenciais/API: não disponíveis
Edge Function: supabase/functions/sync-gcin/index.ts (placeholder)
```

GCIn não deve ser usado como origem oficial no estágio atual. Há referências residuais na interface e nos tipos que precisam ser renomeadas ou retiradas.

### 16.11 E-mail

```text
Edge Function: supabase/functions/sync-email/index.ts
Status: placeholder
Provedor definido: não
Conta conectada: não
OAuth/app password: não
```

O e-mail era uma fonte projetada no handoff antigo, mas não foi priorizado nem implementado.

### 16.12 Vercel/deploy

O handoff antigo registrava tentativa de Vercel bloqueada por branch/repositório. Nesta etapa não houve confirmação de:

- projeto Vercel conectado;
- URL de produção;
- domínio;
- environment variables na Vercel;
- deploy concluído.

Portanto, tratar deploy como **não confirmado**. O endereço `127.0.0.1:3001` é apenas local.

### 16.13 Google AI Studio

O projeto foi inicialmente trabalhado no Google AI Studio, mas não foi identificada uma conexão técnica ativa necessária para executar o Nexo. Não há API do Gemini implementada como funcionalidade central, apesar da dependência `@google/genai` existir no `package.json`. Auditar se ela é realmente utilizada; remover se estiver ociosa.

### 16.14 Documentos de handoff anteriores

Handoff original do Claude disponível localmente em anexo do Codex:

```text
C:\Users\caio.amaral\.codex\attachments\8ab9d82d-57ee-402c-8653-eb7bbe289be9\pasted-text.txt
```

Esse caminho é específico da máquina e pode não existir no ambiente do OpenCode. O conteúdo relevante e atualizado foi consolidado neste `HANDOFF.md`.

### 16.15 Matriz resumida de conexões

| Sistema | Endereço/configuração | Estado real |
|---|---|---|
| GitHub | `controladoriasistemas-create-nexo-fiscal` | Conectado; remoto possivelmente desatualizado |
| Pasta local | workspace no OneDrive corporativo | Fonte mais completa; worktree sujo |
| Supabase Postgres/Auth | projeto `mamrpsfttbrnzztnnagy` | Ativo; schema precisa reconciliação |
| Supabase MCP | `.mcp.json`, read-only | Autorizado anteriormente; reconfirmar |
| Vercel | não identificado | Deploy não confirmado |
| SharePoint | planilha CONTROLADORIA | Link disponível; sem integração/API |
| Excel local | base 08/2026 | Usada na importação inicial |
| Vitória ISISS | credenciais do usuário | Acesso existe; não integrado |
| Vitória ADN | API mTLS/NSU | Código experimental; sem certificado |
| Vila Velha | SOAP ABRASF 2.04 | Código/parser; sem autenticação real |
| GCIn | integração suspensa | Sem credenciais; placeholder |
| E-mail | provedor não definido | Não conectado |
| Google AI Studio | origem de parte do código | Sem dependência operacional confirmada |
