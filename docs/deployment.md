# Deploy da Landing Page

## Vercel

Criar um projeto Vercel conectado ao repositório público da organização
`uaipy-ui` com:

- Root Directory: `apps/landing`
- Framework Preset: Vite
- Build Command: `pnpm build`
- Output Directory: `dist`
- Install Command: `pnpm install --frozen-lockfile`

Configurar `VITE_API_BASE_URL` como variável pública nos ambientes Production,
Preview e Development. Essa variável não é um segredo e será incorporada ao
bundle do navegador.

### Deploy automático (GitHub Actions + Vercel CLI)

O job `deploy` do `.github/workflows/ci.yml` publica landing e dashboard depois
que o job `quality` passa:

- pull request do próprio repositório → deploy de preview (link no PR)
- merge/push na `main` → deploy de produção

Os projetos ficam na conta Vercel `uaipy-dev` (`uaipy-landing` e
`uaipy-dashboard`), cada um com a raiz na pasta do app. Em Settings > Secrets and
variables > Actions do GitHub:

- secret `VERCEL_TOKEN`: criado em https://vercel.com/account/tokens (a CLI não
  pode criar tokens)
- variables `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID_LANDING` e
  `VERCEL_PROJECT_ID_DASHBOARD` (IDs em `apps/*/.vercel/project.json` após
  `vercel link`)

As variáveis `VITE_*` continuam no projeto da Vercel e são baixadas pelo
`vercel pull` durante o deploy.

A integração Git da Vercel fica desligada (`git.deploymentEnabled: false` no
`vercel.json`) para não haver deploy duplicado.

Deploy manual, se necessário:

```bash
pnpm vercel:landing --prod
```

## Domínios e Cloudflare

Adicionar ao projeto Vercel:

- `uaipy.com.br`
- `www.uaipy.com.br`

Adicionar `app.uaipy.com.br` somente quando o projeto do dashboard for publicado.
Na Cloudflare, aplicar os registros DNS indicados pela Vercel. Validar primeiro
com proxy desativado e ativar o proxy depois de confirmar HTTPS e redirects.

O `vercel.json` redireciona todos os caminhos de `www.uaipy.com.br` para o
domínio canônico e fornece fallback para as rotas da SPA.

## CORS da API

A API precisa responder às origens abaixo com `Access-Control-Allow-Origin`:

- `https://uaipy.com.br`
- `https://www.uaipy.com.br`
- `http://localhost:3000`

Não usar `*` se a API futuramente receber credenciais/cookies. O frontend não
contém nenhum token privado.

## Checklist pós-deploy

- [ ] Landing abre em `https://uaipy.com.br`
- [ ] `www.uaipy.com.br` redireciona para o domínio canônico em qualquer caminho
- [ ] `/robots.txt` e `/sitemap.xml` retornam `200`
- [ ] API aparece como online no rodapé
- [ ] Console do navegador não apresenta erro de CORS ou CSP
- [ ] Headers de segurança estão presentes
- [ ] CI passou na branch principal
