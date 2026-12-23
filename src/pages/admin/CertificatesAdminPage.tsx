import { ArrowUpRight, Edit2, Eye, EyeOff, Loader2, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import {
  AdminEmptyState,
  AdminField,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  AdminToast,
  ConfirmDeleteModal,
  FileUploadButton,
  StatusBadge,
} from '../../components/admin/AdminUi'
import { createRow, deleteRow, listRows, setRowStatus, updateRow } from '../../services/cmsService'
import { uploadMediaAsset } from '../../services/storageService'
import type { CmsCertificate, PublishStatus } from '../../types/cms'

const EMPTY = {
  title: '',
  issuer: '',
  issued_date: '',
  credential_id: '',
  credential_url: '',
  file_url: '',
  media_id: null as string | null,
  display_order: 0,
  status: 'draft' as PublishStatus,
}

export function CertificatesAdminPage() {
  const [items, setItems] = useState<CmsCertificate[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CmsCertificate | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsCertificate | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setItems(await listRows<CmsCertificate>('certificates', { orderBy: 'display_order' }))
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openEdit = (item: CmsCertificate) => {
    setEditing(item)
    setForm({
      title: item.title,
      issuer: item.issuer,
      issued_date: item.issued_date,
      credential_id: item.credential_id,
      credential_url: item.credential_url,
      file_url: item.file_url,
      media_id: item.media_id,
      display_order: item.display_order,
      status: item.status,
    })
    setModalOpen(true)
  }

  const handleUpload = async (file: File) => {
    setUploading(true)
    try {
      const asset = await uploadMediaAsset(file, {
        folder: 'certificates',
        label: form.title || file.name,
      })
      setForm((p) => ({ ...p, file_url: asset.public_url, media_id: asset.id }))
      setToast({ type: 'success', message: 'Certificate uploaded.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        const u = await updateRow<CmsCertificate>('certificates', editing.id, form)
        setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
        setToast({ type: 'success', message: 'Certificate updated.' })
      } else {
        const c = await createRow<CmsCertificate>('certificates', form)
        setItems((p) => [...p, c])
        setToast({ type: 'success', message: 'Certificate added.' })
      }
      setModalOpen(false)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Certificates"
        description="Upload certificate PDFs or images, add credential IDs, and manage visibility."
        actions={
          <button type="button" onClick={() => { setEditing(null); setForm({ ...EMPTY, display_order: items.length + 1 }); setModalOpen(true) }} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912]">
            <Plus className="h-3.5 w-3.5" /> Add Certificate
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading...</div>
      ) : items.length === 0 ? (
        <AdminEmptyState message="No certificates uploaded yet." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col rounded-2xl border border-border-subtle bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={item.status} />
                <span className="font-mono text-[11px] text-muted">{item.issued_date}</span>
              </div>
              <h3 className="mt-2.5 font-display text-base font-bold text-foreground">{item.title}</h3>
              <p className="text-xs text-muted">{item.issuer}</p>
              {item.file_url ? (
                <a href={item.file_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-accent-secondary hover:underline">
                  Preview file <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              <div className="mt-auto flex items-center gap-2 border-t border-border-subtle pt-4">
                <button type="button" onClick={async () => {
                  try {
                    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
                    const u = await setRowStatus<CmsCertificate>('certificates', item.id, next)
                    setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
                    setToast({ type: 'success', message: `Marked ${next}.` })
                  } catch (err: unknown) {
                    setToast({ type: 'error', message: err instanceof Error ? err.message : 'Status update failed.' })
                  }
                }} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-2.5 text-xs text-accent-secondary">
                  {item.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button type="button" onClick={() => openEdit(item)} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-subtle bg-bg px-2.5 text-xs text-foreground">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="ml-auto inline-flex h-8 cursor-pointer items-center rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal open={modalOpen} title={editing ? 'Edit Certificate' : 'Add Certificate'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Certificate Title" required><input required className={adminInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Issuer"><input className={adminInputClass} value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} /></AdminField>
            <AdminField label="Issued Date"><input className={adminInputClass} value={form.issued_date} onChange={(e) => setForm({ ...form, issued_date: e.target.value })} /></AdminField>
            <AdminField label="Credential ID"><input className={adminInputClass} value={form.credential_id} onChange={(e) => setForm({ ...form, credential_id: e.target.value })} /></AdminField>
            <AdminField label="Verification URL"><input type="url" className={adminInputClass} value={form.credential_url} onChange={(e) => setForm({ ...form, credential_url: e.target.value })} /></AdminField>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg p-3.5">
            <span className="truncate text-xs text-muted">{form.file_url || 'No file uploaded'}</span>
            <FileUploadButton accept="application/pdf,image/*" label="Upload Certificate" uploading={uploading} onFile={handleUpload} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Visibility"><select className={adminInputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}><option value="draft">Draft</option><option value="published">Published</option></select></AdminField>
            <AdminField label="Order"><input type="number" className={adminInputClass} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} /></AdminField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 cursor-pointer rounded-lg border border-border-subtle bg-card px-4 text-xs text-foreground">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-5 text-xs font-semibold text-[#0B0912]">Save</button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemLabel={deleteTarget?.title ?? ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          try {
            await deleteRow('certificates', deleteTarget.id)
            setItems((p) => p.filter((x) => x.id !== deleteTarget.id))
            setDeleteTarget(null)
            setToast({ type: 'success', message: 'Deleted.' })
          } catch (err: unknown) {
            setToast({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
          } finally {
            setDeleting(false)
          }
        }}
      />
      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
