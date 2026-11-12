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
        <img className="partner-mark" src={lpAssets.partnerMark} alt="Marca parceira" />
      </div>
      <hr />
      <p>Copyright ©2024 UAI.py. Todos os direitos reservados.</p>
      <span className="footer-api" aria-live="polite">
        API: {apiStatus}
      </span>
    </footer>
  )
}
