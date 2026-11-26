import { FAQ } from '../../content/site'

// <details> nativo: abre e fecha por teclado sem JavaScript e o texto continua no HTML
// pré-renderizado, legível por buscadores e assistentes de IA.
export function FaqSection() {
  return (
    <section
      id="perguntas"
      className="faq-section lp-container"
      aria-labelledby="faq-title"
      data-section="perguntas"
    >
      <h2 id="faq-title" className="section-title">
        Perguntas frequentes
      </h2>
      <div className="faq-list">
        {FAQ.map(({ question, answer }) => (
          <details key={question}>
            <summary>
              <h3>{question}</h3>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <p className="faq-more">
        Não encontrou sua resposta?{' '}
        <a href="#contato" data-track="faq_contato">
          Envie sua pergunta para a equipe
        </a>
        .
      </p>
    </section>
  )
}
