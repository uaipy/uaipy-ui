import { lpAssets } from '../../assets/lp'
import { SITE } from '../../content/site'

const EMPTY_GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

export function HeroSection() {
  return (
    <section
      id="topo"
      className="lp-hero lp-container"
      aria-labelledby="hero-title"
      data-section="hero"
    >
      <div className="hero-copy-block">
        <div>
          <p className="hero-eyebrow">UAI.py · Internet das Coisas open source</p>
          <h1 id="hero-title">
            TV boxes reaproveitadas viram <span>centrais de IoT</span>
          </h1>
          <p className="hero-lead">
            A UAI.py instala um novo sistema operacional em TV boxes e as transforma em centrais
            locais que coletam, tratam e exibem dados de sensores, como chuva, umidade e
            temperatura. Tudo com código aberto.
          </p>
          <div className="hero-actions">
            <a className="primary-action" href="#contato" data-track="hero_contato">
              Fale com a equipe <span aria-hidden="true">→</span>
            </a>
            <a
              className="outline-action"
              href={SITE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-track="hero_github"
            >
              Ver código no GitHub
            </a>
          </div>
        </div>
        <div className="hero-trust">
          <p>
            Nasceu da iniciativa “Além do Horizonte”, da Receita Federal, em parceria com o IFTM.
          </p>
          <div className="hero-trust-logos">
            <img
              src={lpAssets.partnerMark}
              alt="Receita Federal"
              width={47}
              height={40}
              decoding="async"
            />
            <img
              src={lpAssets.iftmLogo}
              alt="Instituto Federal do Triângulo Mineiro"
              width={46}
              height={40}
              decoding="async"
            />
          </div>
        </div>
        <ul className="tag-list" aria-label="Características do projeto">
          <li>IoT</li>
          <li>Open source</li>
          <li>E-waste</li>
          <li>Sustentabilidade</li>
        </ul>
      </div>
      {/* no mobile a ilustração fica oculta: um GIF vazio evita baixar os 62 KB à toa */}
      <picture>
        <source media="(max-width: 768px)" srcSet={EMPTY_GIF} />
        <img
          className="hero-device"
          src={lpAssets.heroDevice}
          alt=""
          width={414}
          height={460}
          fetchPriority="high"
        />
      </picture>
    </section>
  )
}
