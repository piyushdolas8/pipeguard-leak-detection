import { SimulatedBadge } from './simulated-badge'

interface PageHeaderProps {
  title: string
  description: string
  simulated?: boolean
}

export function PageHeader({ title, description, simulated = true }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-2 border-b pb-5 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-balance">{title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
      </div>
      {simulated && <SimulatedBadge />}
    </div>
  )
}
