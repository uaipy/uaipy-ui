import { lpAssets } from '../../assets/lp'
import { SITE } from '../../content/site'

export function LandingFooter({ apiStatus }: { apiStatus: string }) {
  return (
    <footer className="lp-footer lp-container" data-section="rodape">
      <div className="footer-main">
        <div>
          <img src={lpAssets.logo} alt="UAI.py" width={161} height={57} loading="lazy" />
          <p>
            Um projeto open source para transformar ideias em soluções de Internet das Coisas
            acessíveis, resilientes e sustentáveis.
          </p>
          <nav className="footer-nav" aria-label="Rodapé">
            <a href="#sobre">Sobre o projeto</a>
            <a href="#demonstracao">Demonstração</a>
            <a href="#perguntas">Perguntas frequentes</a>
            <a href="#contato">Contato</a>
            <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>
        </div>
        <div className="footer-partners">
          <p>Parceiros</p>
          <div>
            <img
              src={lpAssets.iftmLogo}
              alt="Instituto Federal do Triângulo Mineiro"
              width={73}
              height={64}
              loading="lazy"
            />
            <img
              src={lpAssets.partnerMark}
              alt="Receita Federal"
              width={75}
              height={64}
              loading="lazy"
            />
          </div>
        </div>
      </div>
      <hr />
      <p className="footer-copy">Copyright ©2024 UAI.py. Todos os direitos reservados.</p>
      <span className="footer-api" aria-live="polite">
        API: {apiStatus}
      </span>
    </footer>
  )
}
