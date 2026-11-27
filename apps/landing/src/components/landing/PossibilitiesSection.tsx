import { lpAssets } from '../../assets/lp'

const steps = [
  {
    title: 'Reaproveita a TV box',
    text: 'O aparelho recebe um novo sistema operacional e passa a funcionar como central de dados.',
  },
  {
    title: 'Conecta os sensores',
    text: 'A arquitetura é agnóstica: chuva, umidade, temperatura e outras leituras do seu projeto.',
  },
  {
    title: 'Trata e exibe os dados',
    text: 'As leituras são processadas no próprio local e aparecem organizadas em um dashboard.',
  },
] as const

export function PossibilitiesSection() {
  return (
    <section
      id="sobre"
      className="possibilities-section lp-container"
      aria-labelledby="about-title"
      data-section="sobre"
    >
      <div>
        <h2 id="about-title" className="section-title">
          O que é a UAI.py
        </h2>
        <p>
          A UAI.py é um projeto open source que facilita o desenvolvimento de soluções de Internet
          das Coisas. Criamos uma arquitetura agnóstica que usa TV boxes como centrais de
          processamento de dados locais.
        </p>
        <ol className="how-steps" aria-label="Como funciona">
          {steps.map(({ title, text }, index) => (
            <li key={title}>
              <span className="how-step-number" aria-hidden="true">
                {index + 1}
              </span>
              <span>
                <strong>{title}</strong>
                {text}
              </span>
            </li>
          ))}
        </ol>
        <a className="outline-action" href="#demonstracao" data-track="sobre_demonstracao">
          Veja uma demonstração real <span aria-hidden="true">↓</span>
        </a>
      </div>
      <img
        src={lpAssets.possibilities}
        alt=""
        width={380}
        height={348}
        loading="lazy"
        decoding="async"
      />
    </section>
  )
}
