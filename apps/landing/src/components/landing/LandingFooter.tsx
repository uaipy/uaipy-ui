import { lpAssets } from '../../assets/lp'

export function LandingFooter({ apiStatus }: { apiStatus: string }) {
  return (
    <footer className="lp-footer lp-container">
      <div className="footer-main">
        <div>
          <img src={lpAssets.logo} alt="UAI.py" />
          <p>
            Um projeto open source para transformar ideias em soluções de Internet das Coisas
            acessíveis, resilientes e sustentáveis.
          </p>
        </div>
        <div className="footer-partners" aria-label="Parceiros">
          <img src={lpAssets.iftmLogo} alt="Instituto Federal do Triângulo Mineiro" />
          <img src={lpAssets.partnerMark} alt="Receita Federal" />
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
