import { SITE } from '../../content/site'

export function RepositoryBanner() {
  return (
    <section
      className="repository-banner lp-container"
      aria-labelledby="repository-title"
      data-section="repositorio"
    >
      <div>
        <h2 id="repository-title">Quer estudar o código ou contribuir com o projeto?</h2>
        <p>
          A UAI.py é open source. No GitHub você acompanha a evolução do projeto, testa e propõe
          melhorias.
        </p>
      </div>
      <a
        className="yellow-action"
        href={SITE.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-track="banner_github"
      >
        Ver repositório no GitHub
      </a>
    </section>
  )
}
