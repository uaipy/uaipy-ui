# Integrar o dashboard com a API do core-backend

**Status:** ready-for-agent
**App:** `apps/dashboard`
**Contrato:** `core-backend/docs/openapi.yaml` (OpenAPI 3.1, 40 operações)

## Contexto

Hoje o dashboard usa dados demonstrativos: `authService` aceita apenas o código
`123456`, e as páginas de projetos, dispositivos e relatórios usam dados locais.
O backend já expõe tudo o que essas telas precisam. Esta task troca os mocks por
chamadas reais, guiadas pelo contrato OpenAPI.

## Fluxos que passam a funcionar

| Tela                          | Endpoint(s)                                                  |
| ----------------------------- | ------------------------------------------------------------ |
| `/cadastro`                   | `POST /users` (`role` = `accountType`) e depois `POST /auth` |
| `/login`                      | `POST /auth` com `channel: email \| whatsapp`                |
| `/validar-codigo`             | `POST /auth/verify` → `{ token, user }`                      |
| `/projetos`                   | `GET/POST /projects`, `GET/PUT/DELETE /projects/{id}`        |
| `/dispositivos`               | `GET /devices?projectId=`, `POST/PUT/DELETE /devices/{id}`   |
| Actors do device              | `GET /actors?device_id=`, `POST/PUT/DELETE /actors/{id}`     |
| `/relatorios` e gráficos      | `GET /actors/{id}/data?start_date=&end_date=`                |
| Tags no formulário de projeto | `GET/POST /tags`                                             |
| Status da plataforma          | `GET /health`                                                |

## Etapas (em ordem)

### 1. Client tipado a partir da spec

- [ ] Copiar `core-backend/docs/openapi.yaml` para `docs/api/openapi.yaml` e
      adicionar o script `pnpm --filter @uaipy/dashboard api:types`, que gera
      `src/types/api.gen.ts` com `openapi-typescript`.
- [ ] Trocar `services/api-client.ts` por um client com `openapi-fetch`
      (`createClient<paths>({ baseUrl: VITE_API_BASE_URL })`).
- [ ] Middleware do client: injeta `Authorization: Bearer <jwt>` e, em 401,
      limpa a sessão e redireciona para `/login`.
- [ ] Normalizar os **dois formatos de erro** da API num único `ApiError { status, code, message }`: - `{ success: false, error: { message, code } }` (controllers) - `{ error: string, code }` (middleware de auth em 401/403)

### 2. Autenticação real

- [ ] `authService.requestCode` → `POST /auth`; `verifyCode` → `POST /auth/verify`.
- [ ] Cadastro: `POST /users` com `{ name, email, phone, role }`, depois `POST /auth`.
      Tratar `409 USER_ALREADY_EXISTS` e `404 USER_NOT_FOUND` com mensagens na tela.
- [ ] Liberar o canal WhatsApp (o backend já suporta `channel: whatsapp` + `phone`).
- [ ] Sessão (`token` + `user`) num contexto `AuthProvider`, persistida em
      `sessionStorage`. Rotas internas ficam atrás de um `<RequireAuth>`.
- [ ] Usuários `enthusiast` recebem 403 nas rotas de cientista: mostrar estado
      "acesso restrito a cientistas" em vez de quebrar a página.
- [ ] Remover o texto "use 123456" do README e da tela.

### 3. Projetos, dispositivos e actors

- [ ] Hooks TanStack Query por recurso (`useProjects`, `useDevices(projectId)`,
      `useActors(deviceId)`), com mutations que invalidam a lista.
- [ ] Atenção a formatos diferentes: `GET /devices/{id}` e `POST /devices` retornam
      o device direto em `data`; projetos/actors/tags vêm embrulhados (`data.project`, `data.actor`…).
- [ ] Paginação e busca de `/projects` (`page`, `limit`, `search`).
- [ ] Mostrar o `serialNumber` do device (é o que o hardware envia em `POST /actor-data`).

### 4. Leituras e relatórios

- [ ] `ReadingsChart` / `ReportsChart` consomem `GET /actors/{id}/data` com filtro de período.
- [ ] Destacar valores fora das faixas `alert` / `health` do actor.

### 5. Testes e deploy

- [ ] Testes (Vitest) do client: header de auth, normalização de erro, redirect em 401.
- [ ] Atualizar os testes de `AuthPage` para mockar a API em vez do código fixo.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` verdes.
- [ ] Deploy de preview: `pnpm vercel:dashboard` com `VITE_API_BASE_URL` configurada no projeto Vercel.

## Dependências no backend (fora deste repo)

- **CORS:** `CORS_ORIGIN` do backend precisa incluir a URL do preview da Vercel
  (ex.: `https://uaipy-dashboard-*.vercel.app`) e `http://localhost:3001`.
  O backend compara a origem exata, então wildcard parcial não funciona: usar a URL
  fixa do projeto ou adicionar suporte a padrão.
- **Segurança (não bloqueia, mas deve ser corrigido):** `/users` e `/users/{id}`
  estão públicos, incluindo `GET` (lista todos os usuários), `PUT` e `DELETE`.
  Só o `POST` (cadastro) deveria ser público.
- `/tags` é global, não filtrado por usuário.

## Critérios de aceite

- [ ] Um cientista cadastrado faz login por e-mail, recebe o código real e entra no dashboard.
- [ ] Cria um projeto, um device e um actor; as listas atualizam sem recarregar.
- [ ] Leituras enviadas via `POST /actor-data` aparecem no gráfico do actor.
- [ ] Token expirado leva de volta ao `/login` sem tela quebrada.
- [ ] Preview da Vercel funciona sem erro de CORS no console.
