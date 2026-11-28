# Como contribuir

Obrigado pelo interesse na UAI.py! Este guia explica como propor mudanças.

## Antes de começar

- Procure nas [issues](https://github.com/uaipy/uaipy-ui/issues) se o assunto já está
  em discussão.
- Para mudanças grandes, abra uma issue primeiro descrevendo o problema e a proposta.
- Vulnerabilidades não devem virar issue pública: veja [SECURITY.md](SECURITY.md).

## Fluxo

1. Faça um fork e crie uma branch a partir da `main`:
   `feat/descricao-curta`, `fix/descricao-curta` ou `docs/descricao-curta`.
2. Instale e rode o projeto conforme o [README](README.md).
3. Faça a mudança com testes quando fizer sentido.
4. Rode as verificações:
   ```bash
   pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
   ```
5. Abra o pull request para a `main` preenchendo o template.

A `main` é protegida: toda mudança entra por pull request, com o CI verde e revisão
de um mantenedor.

## Padrões

- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/pt-br/)
  (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), em português.
- **Código**: TypeScript estrito, formatado com Prettier e validado pelo ESLint.
- **Acessibilidade**: textos alternativos em imagens, rótulos em campos de formulário,
  foco visível e navegação por teclado.
- **Segredos**: nunca commite `.env`, tokens ou chaves. Variáveis `VITE_*` são públicas.

## Dúvidas

Abra uma issue com a sua pergunta.
