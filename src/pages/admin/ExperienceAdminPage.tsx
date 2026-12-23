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
  splitComma,
  splitLines,
  StatusBadge,
} from '../../components/admin/AdminUi'
import { createRow, deleteRow, listRows, setRowStatus, updateRow } from '../../services/cmsService'
import { uploadMediaAsset } from '../../services/storageService'
import type { CmsExperience, PublishStatus } from '../../types/cms'

const EMPTY = {
  organization: '',
  role: '',
  period: '',
  employment_type: '',
  location: '',
  responsibilities: '',
  technologies: '',
  tasks_completed: '',
  skills_developed: '',
  certificate_url: '',
  certificate_media_id: null as string | null,
  display_order: 0,
  status: 'draft' as PublishStatus,
}

export function ExperienceAdminPage() {
  const [items, setItems] = useState<CmsExperience[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CmsExperience | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsExperience | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setItems(await listRows<CmsExperience>('experiences', { orderBy: 'display_order' }))
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openEdit = (item: CmsExperience) => {
    setEditing(item)
    setForm({
      organization: item.organization,
      role: item.role,
      period: item.period,
      employment_type: item.employment_type,
      location: item.location,
      responsibilities: item.responsibilities.join('\n'),
      technologies: item.technologies.join(', '),
      tasks_completed: item.tasks_completed.join('\n'),
      skills_developed: item.skills_developed.join(', '),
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
        label: `${form.organization || 'Experience'} certificate`,
      })
      setForm((p) => ({ ...p, certificate_url: asset.public_url, certificate_media_id: asset.id }))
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
    const payload = {
      organization: form.organization.trim(),
      role: form.role.trim(),
      period: form.period.trim(),
      employment_type: form.employment_type.trim(),
      location: form.location.trim(),
      responsibilities: splitLines(form.responsibilities),
      technologies: splitComma(form.technologies),
      tasks_completed: splitLines(form.tasks_completed),
      skills_developed: splitComma(form.skills_developed),
      certificate_url: form.certificate_url.trim(),
      certificate_media_id: form.certificate_media_id,
      display_order: form.display_order,
      status: form.status,
    }
    try {
      if (editing) {
        const u = await updateRow<CmsExperience>('experiences', editing.id, payload)
        setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
        setToast({ type: 'success', message: 'Experience updated.' })
      } else {
        const c = await createRow<CmsExperience>('experiences', payload)
        setItems((p) => [...p, c])
        setToast({ type: 'success', message: 'Experience added.' })
      }
      setModalOpen(false)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (item: CmsExperience) => {
    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
    try {
      const u = await setRowStatus<CmsExperience>('experiences', item.id, next)
      setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
      setToast({ type: 'success', message: `Marked ${next}.` })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed.' })
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Experience Management"
        description="Manage internships, roles, responsibilities, technologies, and certificates."
        actions={
          <button type="button" onClick={() => { setEditing(null); setForm({ ...EMPTY, display_order: items.length + 1 }); setModalOpen(true) }} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912]">
            <Plus className="h-3.5 w-3.5" /> Add Experience
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading...</div>
      ) : items.length === 0 ? (
        <AdminEmptyState message="No experience entries yet." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-card p-5">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="font-mono text-xs text-accent-secondary">{item.period}</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-foreground">{item.role}</h3>
                <p className="text-sm text-muted">{item.organization}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggle(item)} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-3 text-xs text-accent-secondary">
                  {item.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {item.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => openEdit(item)} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-subtle bg-bg px-3 text-xs text-foreground">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal open={modalOpen} title={editing ? 'Edit Experience' : 'Add Experience'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Organization" required><input required className={adminInputClass} value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} /></AdminField>
            <AdminField label="Role / Job Title" required><input required className={adminInputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></AdminField>
            <AdminField label="Period" required><input required className={adminInputClass} value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} placeholder="May 2026 – July 2026" /></AdminField>
            <AdminField label="Employment Type"><input className={adminInputClass} value={form.employment_type} onChange={(e) => setForm({ ...form, employment_type: e.target.value })} placeholder="Internship / Remote" /></AdminField>
          </div>
          <AdminField label="Location"><input className={adminInputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></AdminField>
          <AdminField label="Responsibilities" hint="One per line."><textarea rows={3} className={adminInputClass} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} /></AdminField>
          <AdminField label="Projects / Tasks Completed" hint="One per line."><textarea rows={3} className={adminInputClass} value={form.tasks_completed} onChange={(e) => setForm({ ...form, tasks_completed: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Technologies" hint="Comma-separated."><input className={adminInputClass} value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} /></AdminField>
            <AdminField label="Skills Developed" hint="Comma-separated."><input className={adminInputClass} value={form.skills_developed} onChange={(e) => setForm({ ...form, skills_developed: e.target.value })} /></AdminField>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg p-3.5">
            <span className="truncate text-xs text-muted">{form.certificate_url || 'No certificate uploaded'}</span>
            <FileUploadButton accept="application/pdf,image/*" label="Upload Certificate" uploading={uploading} onFile={handleUpload} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Status">
              <select className={adminInputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </AdminField>
            <AdminField label="Order"><input type="number" className={adminInputClass} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} /></AdminField>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 cursor-pointer rounded-lg border border-border-subtle bg-card px-4 text-xs text-foreground">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-5 text-xs font-semibold text-[#0B0912]">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Save
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemLabel={deleteTarget ? `${deleteTarget.role} @ ${deleteTarget.organization}` : ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          try {
            await deleteRow('experiences', deleteTarget.id)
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
