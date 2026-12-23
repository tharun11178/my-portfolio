import { Edit2, Eye, EyeOff, Loader2, Plus, Trash2 } from 'lucide-react'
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
import type { CmsAchievement, PublishStatus } from '../../types/cms'

const EMPTY = {
  title: '',
  organization: '',
  event_date: '',
  category: 'Hackathon' as CmsAchievement['category'],
  description: '',
  achievement_status: 'Verification Pending' as CmsAchievement['achievement_status'],
  certificate_url: '',
  certificate_media_id: null as string | null,
  display_order: 0,
  status: 'draft' as PublishStatus,
}

export function AchievementsAdminPage() {
  const [items, setItems] = useState<CmsAchievement[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CmsAchievement | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsAchievement | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setItems(await listRows<CmsAchievement>('achievements', { orderBy: 'display_order' }))
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openEdit = (item: CmsAchievement) => {
    setEditing(item)
    setForm({
      title: item.title,
      organization: item.organization,
      event_date: item.event_date,
      category: item.category,
      description: item.description,
      achievement_status: item.achievement_status,
      certificate_url: item.certificate_url,
      certificate_media_id: item.certificate_media_id,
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
        label: `${form.title || 'Achievement'} proof`,
      })
      setForm((p) => ({ ...p, certificate_url: asset.public_url, certificate_media_id: asset.id }))
      setToast({ type: 'success', message: 'Proof file uploaded.' })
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
        const u = await updateRow<CmsAchievement>('achievements', editing.id, form)
        setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
        setToast({ type: 'success', message: 'Achievement updated.' })
      } else {
        const c = await createRow<CmsAchievement>('achievements', form)
        setItems((p) => [...p, c])
        setToast({ type: 'success', message: 'Achievement added.' })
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
        title="Achievements Management"
        description="Manage hackathons, datathons, symposiums, events, and verified achievement statuses."
        actions={
          <button type="button" onClick={() => { setEditing(null); setForm({ ...EMPTY, display_order: items.length + 1 }); setModalOpen(true) }} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912]">
            <Plus className="h-3.5 w-3.5" /> Add Entry
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading...</div>
      ) : items.length === 0 ? (
        <AdminEmptyState message="No achievement records yet." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col rounded-2xl border border-border-subtle bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.status} />
                <span className="rounded-full border border-border-strong bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent-secondary">{item.achievement_status}</span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-foreground">{item.title}</h3>
              <p className="mt-1 flex-1 text-xs text-muted">{item.description}</p>
              <div className="mt-4 flex items-center gap-2 border-t border-border-subtle pt-3">
                <button type="button" onClick={async () => {
                  try {
                    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
                    const u = await setRowStatus<CmsAchievement>('achievements', item.id, next)
                    setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
                    setToast({ type: 'success', message: `Marked ${next}.` })
                  } catch (err: unknown) {
                    setToast({ type: 'error', message: err instanceof Error ? err.message : 'Status update failed.' })
                  }
                }} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-2.5 text-xs text-accent-secondary">
                  {item.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {item.status === 'published' ? 'Unpublish' : 'Publish'}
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

      <AdminModal open={modalOpen} title={editing ? 'Edit Achievement' : 'Add Achievement'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Title" required><input required className={adminInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Organization"><input className={adminInputClass} value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} /></AdminField>
            <AdminField label="Date"><input className={adminInputClass} value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} placeholder="2026" /></AdminField>
            <AdminField label="Category">
              <select className={adminInputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CmsAchievement['category'] })}>
                <option value="Hackathon">Hackathon</option>
                <option value="Datathon">Datathon</option>
                <option value="Symposium">Symposium</option>
                <option value="Event">Event</option>
                <option value="Certification">Certification</option>
                <option value="Competition">Competition</option>
              </select>
            </AdminField>
            <AdminField label="Achievement Status">
              <select className={adminInputClass} value={form.achievement_status} onChange={(e) => setForm({ ...form, achievement_status: e.target.value as CmsAchievement['achievement_status'] })}>
                <option value="Verification Pending">Verification Pending</option>
                <option value="Registered">Registered</option>
                <option value="Participated">Participated</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Completed">Completed</option>
                <option value="Awarded">Awarded</option>
              </select>
            </AdminField>
          </div>
          <AdminField label="Description"><textarea rows={3} className={adminInputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></AdminField>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg p-3.5">
            <span className="truncate text-xs text-muted">{form.certificate_url || 'No proof uploaded'}</span>
            <FileUploadButton accept="application/pdf,image/*" label="Upload Proof" uploading={uploading} onFile={handleUpload} />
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
            await deleteRow('achievements', deleteTarget.id)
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
