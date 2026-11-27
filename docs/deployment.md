# Deploy (Cloudflare)

Landing e dashboard são publicados na Cloudflare como Workers que servem apenas
arquivos estáticos (sem script). A configuração de cada app fica versionada em
`apps/<app>/wrangler.jsonc`:

- `assets.directory: ./dist` com `not_found_handling: single-page-application`
  (rotas da SPA caem no `index.html`)
- headers de segurança e cache em `apps/<app>/public/_headers`, copiado para o
  `dist` pelo Vite
- URL `*.workers.dev` ligada para validação e previews de PR

## Deploy automático (GitHub Actions)

O job `deploy` do `.github/workflows/ci.yml` roda depois que o job `quality`
passa:

- merge/push na `main` → produção (`wrangler deploy`)
- pull request do próprio repositório → preview
  (`wrangler versions upload --preview-alias pr-<número>`), sem afetar a
  produção; o link aparece no PR

Configuração única em Settings > Secrets and variables > Actions:

| Tipo     | Nome                    | Valor                                                                    |
| -------- | ----------------------- | ------------------------------------------------------------------------ |
| secret   | `CLOUDFLARE_API_TOKEN`  | Token com o template "Edit Cloudflare Workers", restrito à conta         |
| secret   | `CLOUDFLARE_ACCOUNT_ID` | ID da conta (`wrangler whoami` ou painel da Cloudflare)                  |
| variable | `VITE_API_BASE_URL`     | `https://api.uaipy.com.br`                                               |
| variable | `VITE_WHATSAPP_NUMBER`  | Opcional. Só dígitos, 55 + DDD + número (usado no formulário da landing) |

As variáveis `VITE_*` são públicas e vão para o bundle do navegador. Nunca
coloque segredos nelas.

Deploy manual, se necessário (requer `npx wrangler login`):

```bash
pnpm deploy:landing
pnpm deploy:dashboard
```

## Domínios

Depois de validar a URL `*.workers.dev`, ligar os domínios próprios na
Cloudflare (a zona `uaipy.com.br` precisa estar na mesma conta):

- `uaipy.com.br` → Worker `uaipy-landing` (Custom Domain)
- `app.uaipy.com.br` → Worker `uaipy-dashboard` (Custom Domain)
- `www.uaipy.com.br` → Redirect Rule 301 para `https://uaipy.com.br` mantendo o
  caminho. O `_redirects` dos Workers não faz redirect por domínio. O registro
  DNS do `www` precisa estar com proxy ativo.

Remova antes os registros DNS antigos que apontam para a Vercel; um Custom
Domain não pode ser criado sobre um CNAME existente.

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
- [ ] Rotas internas do dashboard abrem direto (fallback da SPA)
- [ ] API aparece como online no rodapé
- [ ] Console do navegador não apresenta erro de CORS ou CSP
- [ ] Headers de segurança estão presentes (`curl -I`)
- [ ] CI passou na branch principal
