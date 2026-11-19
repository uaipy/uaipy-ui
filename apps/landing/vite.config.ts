import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { imagetools } from 'vite-imagetools'

// imagetools gera versões otimizadas (WebP redimensionado) das fotos no build,
// sem alterar os originais em src/assets.
export default defineConfig({ plugins: [react(), imagetools()] })
