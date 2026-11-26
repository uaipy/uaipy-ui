# UAI.py

Base frontend em React puro, TypeScript, Vite e pnpm workspaces.

- `apps/landing`: landing institucional (`uaipy.com.br`)
- `apps/dashboard`: aplicação principal (`app.uaipy.com.br`)

As aplicações são independentes, compartilham o repositório e usam `@uaipy/ui`.
A API existente não é implementada nem chamada nesta etapa.

O dashboard reproduz as telas do Figma em `/`, `/login`, `/cadastro` e
`/validar-codigo`. Os dados da home e o fluxo de autenticação são demonstrativos:
nenhum e-mail é enviado ou verificado por um backend. Na prévia, use o código `123456` para testar a validação. O canal WhatsApp aparece como indisponível.
O fluxo usa TanStack Query para as mutations, os controles exportados por `@uaipy/ui`
e Apache ECharts para o gráfico de leituras ilustrativas.
Os ícones das páginas usam Lucide; logos e linhas decorativas permanecem como assets.
No app `apps/dashboard/src`, as telas ficam em `pages`, a navegação em `routes`,
os componentes compartilhados em `components`, os arquivos de imagem em `assets`,
os contratos em `types`, as chamadas em `services`, o provider em `contexts`, a
configuração do cliente de queries em `lib` e os hooks em `hooks`.

## Requisitos e desenvolvimento

Node.js 20+ e pnpm 10+.

```bash
pnpm install
cp apps/landing/.env.example apps/landing/.env.local
cp apps/dashboard/.env.example apps/dashboard/.env.local
pnpm dev:landing
# em outro terminal
pnpm dev:dashboard
```

Landing: http://localhost:3000 · Dashboard: http://localhost:3001

## Verificações

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
```

## Vercel e Cloudflare

Use dois projetos Vercel, ambos ligados a este repositório, com Root Directory
`apps/landing` e `apps/dashboard`. Isso preserva os builds independentes sem
duplicar o código.

```bash
pnpm vercel:landing
pnpm vercel:dashboard
```

Na Vercel, associe `uaipy.com.br` e `www.uaipy.com.br` ao projeto landing e
`app.uaipy.com.br` ao projeto dashboard. Configure os registros DNS na
Cloudflare somente durante o deploy. Nenhuma ação externa é executada agora.

O Vite gera uma SPA. Os arquivos `vercel.json` de cada aplicação garantem
fallback para navegação direta e atualização de rotas internas.

## Segurança

Variáveis `VITE_*` são públicas no bundle. Tokens, chaves privadas e segredos da
API devem ficar exclusivamente no backend ou nos secrets da Vercel.
