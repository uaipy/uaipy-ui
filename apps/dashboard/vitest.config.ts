import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    // URL fictícia: os testes mockam o fetch e não dependem do .env local nem da API real
    env: { VITE_API_BASE_URL: 'https://api.test' },
  },
})
