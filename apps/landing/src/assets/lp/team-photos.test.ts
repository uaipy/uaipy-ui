import { describe, expect, it } from 'vitest'
import { photoTitle } from './team-photos'

describe('team photos', () => {
  it('gera a legenda a partir do nome do arquivo', () => {
    expect(photoTitle('./fotos-equipe/equipe-2025.jpg')).toBe('Equipe 2025')
    expect(photoTitle('./fotos-equipe/robotica_2024.webp')).toBe('Robotica 2024')
  })
})
