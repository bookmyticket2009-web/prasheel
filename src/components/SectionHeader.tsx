import type { ReactNode } from 'react'

interface SectionHeaderProps {
  index: string
  label: string
  aside?: ReactNode
}

export function SectionHeader({ index, label, aside }: SectionHeaderProps) {
  return (
    <div className="section-head">
      <span className="section-head__index">{index}</span>
      <span className="section-head__label">{label}</span>
      <span className="section-head__rule" aria-hidden="true" />
      {aside && <span className="section-head__aside">{aside}</span>}
    </div>
  )
}
