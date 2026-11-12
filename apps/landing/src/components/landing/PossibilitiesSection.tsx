import { lpAssets } from '../../assets/lp'

export function PossibilitiesSection() {
  return (
    <section className="possibilities-section lp-container">
      <div>
        <h2>
          EXPLORANDO
          <br />
          POSSIBILIDADES
        </h2>
        <p>
          A proposta da UAI.py é ser um projeto open source que facilite o desenvolvimento de
          soluções de Internet das Coisas. Desenvolvemos uma arquitetura agnóstica que utiliza
          equipamentos TVbox como centrais de processamento de dados locais.
        </p>
        <a className="outline-action" href="#contato">
          Saiba mais <span aria-hidden="true">→</span>
        </a>
      </div>
      <img src={lpAssets.possibilities} alt="Ilustração de possibilidades de uso da UAI.py" />
    </section>
  )
}
