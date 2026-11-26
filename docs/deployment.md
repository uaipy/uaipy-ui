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

O deploy pode ser iniciado pela CLI:

```bash
pnpm vercel:landing
```

O deploy automático por push pode ser feito pela integração GitHub da Vercel.
Não é necessário criar secrets de deploy no GitHub nesse modelo.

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
