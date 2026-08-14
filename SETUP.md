# Nexo Fiscal — Estado do projeto e setup

> **Atenção:** este documento foi reescrito em 14/08/2026 para refletir o estado
> real do projeto (após o handoff do Codex). Ele substitui a versão antiga que
> ainda descrevia o projeto como "protótipo com dados mock".

## 1. O que é o Nexo Fiscal

Sistema interno do Grupo Condonal para controle fiscal de serviços:

1. manter a base real de clientes, contratos e empresas emissoras;
2. consultar e centralizar NFS-e já emitidas — **o Nexo não emite NFS-e**;
3. separar data de emissão, competência fiscal e competência real do serviço;
4. registrar alterações contratuais com histórico, sem sobrescrever o passado;
5. calcular faturamento esperado por contrato/competência;
6. confrontar contrato esperado × NFS-e emitida × movimentações;
7. gerar divergências, trilha de auditoria e visão gerencial.

Diretrizes atuais:

- "Mapa de Faturamento" foi removido.
- Integração com GCIn está **suspensa** e não é fonte oficial.
- Clientes/contratos vêm da planilha orçamentária (SharePoint futuramente).
- Modalidades de faturamento: `nfse`, `recibo`, `cortesia`, `extra`, `pendente`.
- Validação fiscal considera CNPJ **ou** CPF.
- Tipos principais de prestação: `ADM`, `LMO`, `VIG`.
- "Vigência" da planilha = ano do valor/reajuste (ex.: 2026 já reajustado).

## 2. Stack e como executar

- React 19, TypeScript, Vite 6, Tailwind CSS 4.
- Supabase (Postgres, Auth, RLS).
- `fast-xml-parser@5.3.5` fixado (parser ABRASF 2.04 e NFS-e Nacional/ADN).
- Gerenciador: **pnpm** (o `bun.lock` existente deve ser removido — ver §6).

```bash
pnpm install
pnpm run dev          # http://localhost:3000
pnpm run lint         # tsc --noEmit
pnpm run test:nfse        # parser ABRASF 2.04
pnpm run test:nfse:nacional  # parser NFS-e Nacional/ADN
pnpm run test:nfse:import    # motor de importação XML/ZIP (dedup/detecção)
pnpm run build
pnpm run importar:nfse -- caminho\para\notas.zip   # importação manual XML/ZIP
pnpm run capturar:nfse:vitoria  # requer certificado A1 + service role
```

## 3. Variáveis de ambiente

Front-end (`src/lib/supabaseClient.ts`), valores públicos:

```text
VITE_SUPABASE_URL=https://mamrpsfttbrnzztnnagy.supabase.co
VITE_SUPABASE_ANON_KEY=...
```

Backend/scripts (nunca no navegador):

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY   # SEGREDO — nunca em VITE_*, GitHub ou logs
NFSE_CERT_PFX_PATH
NFSE_CERT_PASSWORD
NFSE_CNPJS
NFSE_COMPETENCIA
```

Regras:

- `.env.local` é ignorado pelo Git (só `VITE_*` existem hoje nele).
- `SUPABASE_SERVICE_ROLE_KEY` **nunca** pode ir para `VITE_*`, bundle, GitHub
  ou logs. Ela só existe em ambiente de servidor.
- `scripts/capturar-nfse-vitoria.ts` exige service role local + certificado
  PFX/senha; guarda XML bruto em `.nexo-secure/` (ignorado, modo 0600).

## 4. Estado real (14/08/2026)

### Aplicação

- Login via Supabase Auth + perfis (`faturamento`, `controladoria`, `lideranca`, `admin`).
- Clientes/contratos/empresas reais aparecem na interface.
- Competência padrão: `08/2026`.
- Tela "Notas Fiscais" é consulta/controle de documentos **já emitidos**.
- Mocks principais removidos. Não existe dado mock aparecendo como real.

### Banco (projeto `mamrpsfttbrnzztnnagy`)

- Base importada da planilha de 08/2026: ~455 clientes, ~516 contratos,
  11 empresas emissoras com CNPJ, 0 NFs reais (contagens a reconfirmar).
- Schema real usa: `clientes`, `movimentacoes`, `historico_eventos`,
  `itens_conciliacao_nfse`, `notas_fiscais` (com competências, fonte e
  identificador). **Não confundir com os nomes das migrations iniciais**
  (`clientes_tomadores`, `movimentacoes_mensais`, `historico_logs`).

### Migrations

`0001`–`0012` existem localmente. Estado de aplicação no Supabase:
**não presumir aplicadas**. 0010 tem aplicação confirmada; 0011 e 0012 são
locais (não confirmadas). Antes de aplicar, comparar `information_schema`,
`pg_policies`, constraints e índices com o banco real.

### NFS-e

- `src/backend/nfse/`: parsers ABRASF 2.04 (Vila Velha) e NFS-e Nacional/ADN
  (Vitória), transporte mTLS A1 e conectores. Testados com fixtures sintéticas;
  **nenhuma captura real** (sem certificado digital).
- Vitória: Sistema Nacional desde 01/01/2026; API ADN requer e-CNPJ A1.
  Logins ISISS não autenticam a API.
- Caminho sem certificado: importação manual XML/ZIP/Excel (próximo incremento).

### Integrações

| Sistema | Estado |
|---|---|
| GCIn | Suspenso; apenas referências residuais na UI (a limpar) |
| Vitória ADN | Código experimental; sem certificado A1 |
| Vila Velha SOAP | Código/parser; sem autenticação real |
| E-mail | Placeholder; sem conta conectada |
| SharePoint | Planilha manual; sem integração/API |
| Vercel | Deploy **não confirmado** |
| Edge Functions | Esqueletos; sem deploy confirmado |

## 5. Roadmap em execução

- **Fase 0 — preservar e reconciliar:** [x] branch/commits do worktree;
  [ ] introspectar schema real × migrations; [ ] confirmar contagens; [ ] rodar
  advisors de segurança/performance do Supabase; [x] corrigir este documento.
- **Fase 1 — fechar base cadastral:** validar duplicidades; remover linguagem
  GCIn da UI; sincronização idempotente via planilha/SharePoint.
- **Fase 2 — entrada real de NFS-e sem certificado:** [x] motor de importação
  seguro e idempotente de XML/ZIP (Nacional + ABRASF) em `src/backend/nfse/importador.ts`
  + CLI `pnpm run importar:nfse`; [ ] alternativa CSV/XLSX; [ ] tela no front-end.
- **Fase 3 — movimentações contratuais:** revisar/aplicar 0011; versões
  imutáveis e valor esperado por competência.
- **Fase 4 — conciliação:** valor esperado × valor emitido por
  cliente/empresa/serviço/cidade/contrato.
- **Fase 5 — automação:** certificados A1; worker backend seguro (mTLS fora
  do navegador); cursor NSU por CNPJ com idempotência.

## 6. Pendências técnicas conhecidas

1. Reconciliar migrations com o schema real (nomes divergentes).
2. Confirmar/aprimorar RLS (ver auditoria; políticas permissivas antigas
   combinam por `OR` e podem anular restrições por perfil).
3. Remover `bun.lock` (usar só pnpm) e `@google/genai`/`express` ociosos.
4. Code splitting do bundle (1,2 MB / 310 kB gzip).
5. Limpar nomenclatura de "emissão"/GCIn remanescente na UI.
