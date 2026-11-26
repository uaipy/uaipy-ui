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

## Deploy (Cloudflare)

Cada aplicação é publicada na Cloudflare como um Worker de arquivos estáticos,
configurado em `apps/<app>/wrangler.jsonc` (fallback de SPA para rotas internas e
headers em `public/_headers`). O deploy é automático pelo GitHub Actions: preview
em cada pull request e produção a cada merge na `main`. Detalhes, secrets e
domínios em [`docs/deployment.md`](docs/deployment.md).

```bash
pnpm deploy:landing
pnpm deploy:dashboard
```

## Segurança

Variáveis `VITE_*` são públicas no bundle. Tokens, chaves privadas e segredos da
API devem ficar exclusivamente no backend ou nos secrets do GitHub/Cloudflare.
