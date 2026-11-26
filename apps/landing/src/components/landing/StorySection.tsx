import type { ReactNode } from 'react'
import { lpAssets } from '../../assets/lp'

const stories: readonly { image: string; alt: string; text: ReactNode }[] = [
  {
    image: lpAssets.stories[0],
    alt: 'Pilha de caixas de TV boxes recebidas pelo projeto',
    text: 'Após receber os dispositivos, era hora de avaliar as possibilidades, mas primeiro era necessário entender com o que estávamos trabalhando.',
  },
  {
    image: lpAssets.stories[1],
    alt: 'Bancada de testes com monitores exibindo o sistema Armbian',
    text: 'Depois de diversos testes e conversas, entendemos melhor as limitações técnicas do hardware e o que precisava ser feito para seguir com o projeto.',
  },
  {
    image: lpAssets.stories[2],
    alt: 'TV box funcionando como central UAI.py, ligada a um monitor',
    text: (
      <>
        Com o novo sistema operacional implementado no dispositivo, ele passou a funcionar como uma
        central de tratamento de dados, a <strong>UAI.py</strong>!
      </>
    ),
  },
]

export function StorySection() {
  return (
    <section
      id="historia"
      className="story-section lp-container"
      aria-labelledby="story-title"
      data-section="historia"
    >
      <h2 id="story-title" className="section-title">
        O início de tudo
      </h2>
      <ol className="story-list">
        {stories.map(({ image, alt, text }, index) => (
          <li className={`story${index % 2 ? ' reverse' : ''}`} key={image}>
            <div className="story-image">
              <img src={image} alt={alt} width={200} height={200} loading="lazy" decoding="async" />
            </div>
            <span className="story-number" aria-hidden="true">
              {index + 1}
            </span>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <p className="next-chapter">
        <span aria-hidden="true" /> Continua no próximo capítulo
      </p>
    </section>
  )
}
