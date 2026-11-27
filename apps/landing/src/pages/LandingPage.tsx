import { useEffect } from 'react'
import { useApiStatus } from '../hooks/use-api-status'
import { trackCtaClicks } from '../lib/analytics'
import { ApplicationsSection } from '../components/landing/ApplicationsSection'
import { ContactSection } from '../components/landing/ContactSection'
import { DashboardCtaSection } from '../components/landing/DashboardCtaSection'
import { DemoSection } from '../components/landing/DemoSection'
import { EventsSection } from '../components/landing/EventsSection'
import { FaqSection } from '../components/landing/FaqSection'
import { LandingFooter } from '../components/landing/LandingFooter'
import { LandingHeader } from '../components/landing/LandingHeader'
import { PossibilitiesSection } from '../components/landing/PossibilitiesSection'
import { RepositoryBanner } from '../components/landing/RepositoryBanner'
import { StatsSection } from '../components/landing/StatsSection'
import { StorySection } from '../components/landing/StorySection'
import { HeroSection } from '../components/landing/HeroSection'

export function LandingPage() {
  const { data, error, isLoading } = useApiStatus()
  const apiStatus = isLoading
    ? 'verificando'
    : error
      ? 'indisponível'
      : `online · HTTP ${data?.status ?? 200}`

  useEffect(() => trackCtaClicks(), [])

  /* Jornada: proposta de valor → credibilidade → o que é e como funciona → origem →
     aplicações → prova visual (demo com dados reais) → convite ao dashboard → prova social (eventos) → código aberto →
     objeções (FAQ) → conversão (contato). */
  return (
    <div className="lp-page">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <LandingHeader />
      <main id="conteudo">
        <HeroSection />
        <StatsSection />
        <PossibilitiesSection />
        <StorySection />
        <ApplicationsSection />
        <DemoSection />
        <DashboardCtaSection />
        <EventsSection />
        <RepositoryBanner />
        <FaqSection />
        <ContactSection />
      </main>
      <LandingFooter apiStatus={apiStatus} />
    </div>
  )
}
