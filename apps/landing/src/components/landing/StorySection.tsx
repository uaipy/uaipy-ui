import type { ReactNode } from 'react'
import { lpAssets } from '../../assets/lp'

const stories: readonly [string, ReactNode][] = [
  [
    lpAssets.stories[0],
    'Após receber os dispositivos, era hora de avaliar as possibilidades, mas primeiro era necessário entender com o que estávamos trabalhando.',
  ],
  [
    lpAssets.stories[1],
    'Depois de diversos testes e conversas, entendemos melhor as limitações técnicas do hardware e o que precisava ser feito para seguir com o projeto.',
  ],
  [
    lpAssets.stories[2],
    <>
      Com o novo sistema operacional implementado no dispositivo, ele passou a funcionar como uma
      central de tratamento de dados, a <strong>UAI.py</strong>!
    </>,
  ],
]

export function StorySection() {
  return (
    <section id="projeto" className="story-section lp-container" aria-labelledby="story-title">
      <h2 id="story-title">O INÍCIO DE TUDO</h2>
      <div className="story-list">
        {stories.map(([image, text], index) => (
          <article className={index % 2 ? 'story reverse' : 'story'} key={image}>
            <div className="story-image">
              <img src={image} alt="" />
            </div>
            <span className="story-number">{index + 1}</span>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <span className="story-connector" aria-hidden="true" />
      <div className="next-chapter">
        <span /> CONTINUA NO PRÓXIMO CAPÍTULO
      </div>
    </section>
  )
}
