import { Plus } from 'lucide-react'
import { lpAssets } from '../../assets/lp'

export function HeroSection() {
  return (
    <section id="topo" className="lp-hero lp-container" aria-labelledby="hero-title">
      <div className="hero-copy-block">
        <div>
          <h1 id="hero-title">
            SEJA BEM-VINDO AO UNIVERSO <span>UAI.py</span>
          </h1>
          <p>
            Saiba mais sobre o nosso projeto, que surgiu a partir da iniciativa “Além do Horizonte”
            da Receita Federal do Brasil, possibilitando a criação das ideias aqui apresentadas.
          </p>
          <a className="primary-action" href="#projeto">
            Conheça mais <Plus aria-hidden="true" size={18} />
          </a>
        </div>
        <div className="tag-list" aria-label="Características do projeto">
          <span>IoT</span>
          <span>Open Source</span>
          <span>E-waste</span>
          <span>Sustentabilidade</span>
        </div>
      </div>
      <img className="hero-device" src={lpAssets.heroDevice} alt="Dispositivo UAI.py" />
    </section>
  )
}
