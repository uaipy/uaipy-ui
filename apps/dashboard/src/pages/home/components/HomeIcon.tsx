import type { LucideIcon } from 'lucide-react'

export function HomeIcon({
  icon: Icon,
  className,
}: {
  icon: LucideIcon
  className?: string
}) {
  return <Icon aria-hidden="true" className={['home-icon', className].filter(Boolean).join(' ')} />
}
