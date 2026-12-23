import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import type { PublishStatus } from '../../types/cms'
import { cn } from '../../utils/cn'

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function StatusBadge({ status }: { status: PublishStatus }) {
  const published = status === 'published'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase',
        published
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {published ? 'Published' : 'Draft'}
    </span>
  )
}

export function AdminModal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  maxWidth?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />
      <div
        className={cn(
          'relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-border-strong bg-bg-elevated shadow-2xl',
          maxWidth,
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6">
          <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-card text-foreground hover:border-border-strong"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmDeleteModal({
  open,
  itemLabel,
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean
  itemLabel: string
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <AdminModal open={open} title="Confirm Deletion" onClose={onCancel} maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            Permanently delete <strong className="font-semibold">{itemLabel}</strong>? This
            action cannot be undone.
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-border-subtle bg-card px-4 text-xs font-medium text-foreground hover:border-border-strong"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Delete
          </button>
        </div>
      </div>
    </AdminModal>
  )
}

export function AdminToast({
  toast,
  onDismiss,
}: {
  toast: { type: 'success' | 'error'; message: string } | null
  onDismiss: () => void
}) {
  if (!toast) return null
  return (
    <div
      role="status"
      className={cn(
        'fixed right-5 bottom-5 z-[90] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-xl backdrop-blur-md sm:text-sm',
        toast.type === 'success'
          ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
          : 'border-rose-500/40 bg-rose-950/90 text-rose-100',
      )}
    >
      {toast.type === 'success' ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
      ) : (
        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="cursor-pointer opacity-75 hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}

export function AdminField({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-foreground">
        {label} {required ? <span className="text-accent">*</span> : null}
      </span>
      {children}
      {hint ? <span className="block text-[11px] text-muted">{hint}</span> : null}
    </label>
  )
}

export const adminInputClass =
  'w-full rounded-xl border border-border-subtle bg-bg px-3.5 py-2 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none'

export function FileUploadButton({
  accept,
  label = 'Upload file',
  uploading = false,
  onFile,
}: {
  accept: string
  label?: string
  uploading?: boolean
  onFile: (file: File) => void
}) {
  const [inputKey, setInputKey] = useState(0)

  return (
    <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-accent-soft px-3.5 text-xs font-medium text-accent-secondary transition-colors hover:bg-accent/20">
      {uploading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{uploading ? 'Uploading...' : label}</span>
      <input
        key={inputKey}
        type="file"
        accept={accept}
        disabled={uploading}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) {
            onFile(file)
            setInputKey((k) => k + 1)
          }
        }}
      />
    </label>
  )
}

export function AdminEmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-strong bg-card/50 px-6 py-12 text-center">
      <p className="text-sm text-muted">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function splitComma(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}
