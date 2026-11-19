import { useId, type ReactNode } from 'react'
import { Button, Typography } from '@uaipy/ui'

interface DashboardDialogProps {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}

export function DashboardDialog({ title, description, onClose, children }: DashboardDialogProps) {
  const titleId = useId()
  return (
    <div
      className="dashboard-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <section
        className="dashboard-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="dashboard-panel-heading">
          <Typography as="h2" size="xl" id={titleId}>
            {title}
          </Typography>
          {description && <p>{description}</p>}
        </div>
        {children}
      </section>
    </div>
  )
}

interface ConfirmDialogProps {
  title: string
  description: string
  confirmLabel: string
  pending?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  pending,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <DashboardDialog title={title} description={description} onClose={onClose}>
      <div className="dashboard-dialog-actions">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="button"
          className="dashboard-delete-confirm"
          loading={pending}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </DashboardDialog>
  )
}
