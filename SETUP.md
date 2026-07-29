# Nexo Fiscal — Setup de Infraestrutura (nuvem, custo zero)

Este guia cobre só a parte que exige criar conta/login em algum serviço —
por isso precisa ser feita manualmente. O resto (schema, código, adapters,
edge functions) já está pronto no repositório.

## Visão geral da stack escolhida

| Camada        | Serviço   | Por quê                                             | Custo    |
|---------------|-----------|------------------------------------------------------|----------|
| Código        | GitHub    | Versionamento, dispara deploy automático              | Grátis   |
| Front-end     | Vercel    | Deploy automático a cada push, HTTPS grátis            | Grátis   |
| Banco + Auth  | Supabase  | Postgres gerenciado + login por perfil + Edge Functions| Grátis*  |

\* Free tier do Supabase: banco pausa após 1 semana sem uso (reativa sozinho
no primeiro acesso), 500MB de banco, 50k usuários autenticados/mês.

## Status atual

- [x] Repositório GitHub conectado ao AI Studio
- [x] Projeto Supabase criado (região São Paulo)
- [x] `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` configuradas
- [x] `supabase/migrations/0001_init.sql` aplicado (schema principal)
- [x] `supabase/migrations/0002_staging_linhas_perfis.sql` aplicado
      (tabelas de staging, linhas de serviço, perfis de acesso)
- [x] `supabase/functions/` criadas (sync-gcin, sync-nfse, sync-email,
      processar-conciliacao) — todas em modo esqueleto, sem integração real
- [ ] Deploy do front-end na Vercel
- [ ] Deploy das Edge Functions no Supabase
- [ ] Acesso real ao GCin (aguardando TI/fornecedor)
- [ ] Acesso real aos webservices de NFS-e de Vitória e Vila Velha
      (aguardando TI/prefeitura)
- [ ] Acesso real à caixa de e-mail de avisos de emissão
- [ ] Regras de acesso por perfil (Faturamento / Controladoria / Liderança)

## Deploy do front-end na Vercel (pendente)

1. Crie conta em https://vercel.com (login com GitHub).
2. **Add New → Project** → selecione o repositório do Nexo Fiscal.
3. Framework preset: **Vite** (a Vercel detecta sozinha).
4. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. A partir daí, todo push na branch principal atualiza o site
   automaticamente.

## Deploy das Edge Functions (pendente)

As functions em `supabase/functions/` ainda não foram publicadas — hoje
elas só existem como código no repositório. Quando fizer sentido ativá-las:

(Requer a CLI do Supabase instalada e login feito — `supabase login`.)

## O que NÃO fazer ainda

- Não criar usuário/senha de produção nem convidar ninguém no Supabase Auth
  até definirmos as regras de acesso por perfil.
- Não conectar nada de GCin/Prefeitura/E-mail ainda — as tabelas
  `staging_gcin_eventos`, `staging_nfse_portal` e `staging_email_avisos`
  já existem prontas para receber esses dados quando os acessos forem
  levantados com TI/fornecedores.

## Próximos passos (em ordem sugerida)

1. Deploy do front-end na Vercel (só leitura de dados mock por enquanto).
2. Definir regras de acesso por perfil (RLS por Faturamento/Controladoria/
   Liderança).
3. Levantar credenciais do GCin com a TI e implementar `sync-gcin` de
   verdade.
4. Levantar acesso aos webservices de NFS-e (Vitória/Vila Velha) e
   implementar `sync-nfse`.
5. Definir provedor de e-mail (Gmail/Outlook) e implementar `sync-email`.
6. Ativar `processar-conciliacao` rodando o motor real sobre o banco.
