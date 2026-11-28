# UAI.py · Interface web

Landing page e dashboard da [UAI.py](https://uaipy.com.br), um projeto open source que
transforma TV boxes reaproveitadas em centrais de IoT para coletar, tratar e exibir dados
de sensores (chuva, umidade, temperatura e outros).

| App          | Pasta            | Produção                                     |
| ------------ | ---------------- | -------------------------------------------- |
| Landing page | `apps/landing`   | [uaipy.com.br](https://uaipy.com.br)         |
| Dashboard    | `apps/dashboard` | [app.uaipy.com.br](https://app.uaipy.com.br) |

As duas aplicações consomem a API do core-backend (contrato em
[`docs/api/openapi.yaml`](docs/api/openapi.yaml)) e usam o design system `@uaipy/ui`.

## Stack

React 19, TypeScript, Vite e pnpm workspaces. O dashboard usa TanStack Query,
Apache ECharts e Lucide. A landing é pré-renderizada no build (SEO) e hidratada no
navegador. Testes com Vitest.

## Como rodar

Requisitos: Node.js 20+ e pnpm 10+.

```bash
pnpm install
cp apps/landing/.env.example apps/landing/.env.local
cp apps/dashboard/.env.example apps/dashboard/.env.local
pnpm dev:landing     # http://localhost:3000
pnpm dev:dashboard   # http://localhost:3001 (em outro terminal)
```

Os arquivos `.env.example` apontam para a API pública (`https://api.uaipy.com.br`).
Variáveis `VITE_*` vão para o bundle do navegador: nunca coloque segredos nelas.

## Verificações

Rode antes de abrir um pull request (o CI executa as mesmas):

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm build
```

## Estrutura

```
apps/
  landing/     landing page (pré-render em scripts/prerender.mjs)
  dashboard/   aplicação autenticada: pages, routes, components, services, hooks
docs/
  api/         contrato OpenAPI da API
  grafana/     painel de observabilidade para o Grafana
  deployment.md
```

## Deploy

Cada app é publicado na Cloudflare como um Worker de arquivos estáticos, pelo GitHub
Actions: preview em pull requests do próprio repositório e produção a cada merge na
`main`. Detalhes em [`docs/deployment.md`](docs/deployment.md).

## Contribuindo

Contribuições são bem-vindas. Leia o [guia de contribuição](CONTRIBUTING.md) e o
[código de conduta](CODE_OF_CONDUCT.md). Para reportar uma vulnerabilidade, siga a
[política de segurança](SECURITY.md); não abra issue pública.

## Licença

[MIT](LICENSE)
