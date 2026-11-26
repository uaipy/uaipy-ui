import background from './Background.svg'
import heroDevice from './hero-device.svg'
import logo from './logo.svg'
import partnerMark from './partner-mark.svg'
import iftmLogo from './iftm-logo.png'
import possibilities from './possibilities.svg'
import story1 from './story-1.svg'
import story2 from './story-2.svg'
import story3 from './story-3.svg'
import statsBackground from './stats-bg.jpg'
import eventMnr2024 from './event-mnr-2024.jpg'
import eventRobocup2025 from './event-robocup-2025.jpg'
import whatsapp from './whatsapp.svg'

export const lpAssets = {
  background,
  heroDevice,
  logo,
  partnerMark,
  iftmLogo,
  possibilities,
  stories: [story1, story2, story3],
  statsBackground,
  events: { mnr2024: eventMnr2024, robocup2025: eventRobocup2025 },
  whatsapp,
} as const
