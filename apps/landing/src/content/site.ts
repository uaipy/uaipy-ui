// Fonte única dos textos que aparecem tanto na página quanto nos metadados (index.html e JSON-LD).
// O teste em site.test.ts garante que o index.html continua alinhado com estas constantes.

export const SITE = {
  url: 'https://uaipy.com.br/',
  name: 'UAI.py',
  title: 'IoT open source com TV boxes reaproveitadas | UAI.py',
  description:
    'A UAI.py transforma TV boxes reaproveitadas em centrais de IoT open source que coletam e exibem dados de sensores de chuva, umidade e temperatura.',
  githubUrl: 'https://github.com/uaipy',
  logoUrl: 'https://uaipy.com.br/logo.png',
  ogImageUrl: 'https://uaipy.com.br/og-image.jpg',
} as const

/* Número público do WhatsApp da equipe, só dígitos com DDI e DDD (formato: 55 + DDD + número).
   Sem ele, o link abre o WhatsApp pedindo para a pessoa escolher o contato. */
const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(
  /\D/g,
  '',
)

export function buildWhatsAppUrl(name: string, message: string, phone = whatsappNumber) {
  const text = `Olá! Meu nome é ${name.trim()} e vim pelo site da UAI.py. ${message.trim()}`
  return `https://wa.me/${phone ?? ''}?text=${encodeURIComponent(text)}`
}

/* Respostas baseadas apenas no que o projeto já publica nesta página. Valide com a equipe
   antes de ampliar (licença, custos, suporte etc. não foram informados). */
export const FAQ = [
  {
    question: 'O que é a UAI.py?',
    answer:
      'É um projeto open source de Internet das Coisas (IoT). A UAI.py instala um novo sistema operacional em TV boxes e as transforma em centrais locais que coletam, tratam e exibem dados de sensores.',
  },
  {
    question: 'Por que usar TV boxes?',
    answer:
      'Reaproveitar TV boxes dá uma nova função a um equipamento que viraria lixo eletrônico (e-waste) e permite processar os dados no próprio local, perto dos sensores.',
  },
  {
    question: 'Que tipo de projeto posso montar com a UAI.py?',
    answer:
      'A arquitetura é agnóstica, então não depende de um sensor específico. Exemplos de aplicação são pluviômetros, sensores de umidade e sensores de temperatura, com os dados exibidos em um dashboard.',
  },
  {
    question: 'O código da UAI.py é aberto?',
    answer:
      'Sim. O projeto é open source e o código está publicado no GitHub da UAI.py, onde você pode estudar, testar e contribuir.',
  },
  {
    question: 'Como surgiu o projeto?',
    answer:
      'A UAI.py surgiu a partir da iniciativa “Além do Horizonte”, da Receita Federal do Brasil, e conta com a parceria do Instituto Federal do Triângulo Mineiro (IFTM).',
  },
  {
    question: 'Como posso propor uma parceria ou tirar uma dúvida?',
    answer:
      'Use o formulário de contato desta página. Ele abre uma conversa no WhatsApp com a sua mensagem pronta para envio.',
  },
] as const

export function buildStructuredData() {
  const orgId = `${SITE.url}#organizacao`
  const siteId = `${SITE.url}#site`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: SITE.name,
        url: SITE.url,
        logo: { '@type': 'ImageObject', url: SITE.logoUrl, width: 512, height: 181 },
        description:
          'Projeto open source que transforma TV boxes reaproveitadas em centrais locais de Internet das Coisas.',
        sameAs: [SITE.githubUrl],
      },
      {
        '@type': 'WebSite',
        '@id': siteId,
        url: SITE.url,
        name: SITE.name,
        inLanguage: 'pt-BR',
        publisher: { '@id': orgId },
      },
      {
        '@type': 'WebPage',
        '@id': `${SITE.url}#pagina`,
        url: SITE.url,
        name: SITE.title,
        description: SITE.description,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': siteId },
        about: { '@id': orgId },
        primaryImageOfPage: { '@type': 'ImageObject', url: SITE.ogImageUrl },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE.url}#perguntas`,
        inLanguage: 'pt-BR',
        mainEntity: FAQ.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  }
}
