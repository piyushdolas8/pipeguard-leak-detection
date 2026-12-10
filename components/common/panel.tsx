import { cn } from '@/lib/utils'

interface PanelProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function Panel({ title, description, action, className, children }: PanelProps) {
  return (
    <section className={cn('flex flex-col rounded-lg border bg-card', className)}>
      <header className="flex items-start justify-between gap-4 border-b px-5 py-3">
        <div className="flex flex-col">
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="flex-1 p-5">{children}</div>
    </section>
  )
}
