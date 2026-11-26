// Imagens em WebP no dobro do tamanho exibido (telas 2x). As originais eram SVGs do Figma com
// JPEG/PNG embutido em base64 (~7 MB no total); as versões abaixo somam ~530 KB.
import heroDevice from './hero-device.webp'
import logo from './logo.webp'
import partnerMark from './partner-mark.webp'
import iftmLogo from './iftm-logo.webp'
import possibilities from './possibilities.webp'
import story1 from './story-1.webp'
import story2 from './story-2.webp'
import story3 from './story-3.webp'
import statsBackground from './stats-bg.webp'
import eventMnr2024Large from './event-mnr-2024-1600.webp'
import eventMnr2024Small from './event-mnr-2024-800.webp'
import eventRobocup2025Large from './event-robocup-2025-1600.webp'
import eventRobocup2025Small from './event-robocup-2025-800.webp'
import whatsapp from './whatsapp.svg'

export const lpAssets = {
  heroDevice,
  logo,
  partnerMark,
  iftmLogo,
  possibilities,
  stories: [story1, story2, story3],
  statsBackground,
  events: {
    mnr2024: { small: eventMnr2024Small, large: eventMnr2024Large, width: 1600, height: 702 },
    robocup2025: {
      small: eventRobocup2025Small,
      large: eventRobocup2025Large,
      width: 1600,
      height: 1000,
    },
  },
  whatsapp,
} as const
