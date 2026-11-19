/**
 * Fotos do carrossel de eventos: todo arquivo de imagem em ./fotos-equipe entra
 * automaticamente, em ordem alfabética. O nome vira a legenda
 * ("equipe-2025.jpg" → "Equipe 2025").
 */
const modules = import.meta.glob<string>('./fotos-equipe/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', {
  eager: true,
  import: 'default',
  query: { w: '1600', format: 'webp', quality: '78' },
})

export interface TeamPhoto {
  src: string
  title: string
}

export function photoTitle(path: string) {
  const name = path
    .split('/')
    .pop()!
    .replace(/\.[^.]+$/, '')
  const words = name.replace(/[-_]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const teamPhotos: TeamPhoto[] = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src]) => ({ src, title: photoTitle(path) }))
