import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { teamPhotos } from '../../assets/lp/team-photos'

const AUTOPLAY_MS = 5_000

export function EventsSection() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = teamPhotos.length
  const go = (next: number) => setIndex(((next % count) + count) % count)

  // Avança sozinho; pausa com mouse/foco e respeita "reduzir movimento".
  useEffect(() => {
    if (count < 2 || paused) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % count),
      AUTOPLAY_MS,
    )
    return () => window.clearInterval(timer)
  }, [count, paused])

  if (count === 0) return null
  const current = teamPhotos[index]

  return (
    <section className="events-section lp-container" aria-labelledby="events-title">
      <header>
        <h2 id="events-title">EVENTOS</h2>
        <p>Já levamos a UAI.py para diversos eventos tech por todo o Brasil!</p>
      </header>
      <div
        className="event-card"
        role="region"
        aria-roledescription="carrossel"
        aria-label="Fotos da equipe em eventos"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') go(index + 1)
          if (event.key === 'ArrowLeft') go(index - 1)
        }}
      >
        {teamPhotos.map((photo, photoIndex) => (
          <img
            key={photo.src}
            className={`event-slide${photoIndex === index ? ' is-active' : ''}`}
            src={photo.src}
            alt={photo.title}
            loading={photoIndex === 0 ? 'eager' : 'lazy'}
            decoding="async"
            aria-hidden={photoIndex !== index}
          />
        ))}
        <div className="event-caption" aria-live="polite">
          <h3>{current.title}</h3>
          {count > 1 && (
            <p>
              {index + 1} de {count}
            </p>
          )}
        </div>
        {count > 1 && (
          <>
            <button
              type="button"
              className="event-nav is-prev"
              aria-label="Foto anterior"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft aria-hidden="true" size={24} />
            </button>
            <button
              type="button"
              className="event-nav is-next"
              aria-label="Próxima foto"
              onClick={() => go(index + 1)}
            >
              <ChevronRight aria-hidden="true" size={24} />
            </button>
            <div className="event-dots">
              {teamPhotos.map((photo, photoIndex) => (
                <button
                  key={photo.src}
                  type="button"
                  className={photoIndex === index ? 'is-active' : undefined}
                  aria-label={`Ir para ${photo.title}`}
                  aria-current={photoIndex === index}
                  onClick={() => go(photoIndex)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
