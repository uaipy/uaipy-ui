// Pré-renderiza a landing no build: injeta o HTML do React e o JSON-LD no dist/index.html.
// Assim o conteúdo chega pronto para buscadores, prévias de links e assistentes de IA que não
// executam JavaScript, e o texto aparece antes de o bundle carregar (melhor FCP/LCP).
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const htmlPath = resolve(root, 'dist/index.html')
const ssrDir = resolve(root, 'dist-ssr')

const { render, structuredData } = await import(resolve(ssrDir, 'entry-server.js'))

const template = await readFile(htmlPath, 'utf8')
const appHtml = render()

if (!template.includes('<div id="root"></div>')) {
  throw new Error('prerender: <div id="root"></div> não encontrado em dist/index.html')
}

const html = template
  .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
  .replace(
    '</head>',
    `  <script type="application/ld+json">${structuredData()}</script>\n  </head>`,
  )

await writeFile(htmlPath, html)
await rm(ssrDir, { recursive: true, force: true })
console.log(`prerender: dist/index.html gerado (${Math.round(html.length / 1024)} KB)`)
