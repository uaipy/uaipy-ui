import { lpAssets } from '../../assets/lp'

export function LandingHeader() {
  return (
    <header className="lp-header">
      <a href="#topo" aria-label="UAI.py, início">
        <img src={lpAssets.logo} alt="UAI.py" />
      </a>
      <nav aria-label="Navegação principal">
        <a href="#projeto">Sobre o projeto</a>
        <a href="#demonstracao">Demonstração</a>
        <a href="https://github.com/uaipy-ui" target="_blank" rel="noreferrer">
          Repositório
        </a>
        <a href="#contato">Fale conosco</a>
      </nav>
    </header>
  )
}
