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
import type { CmsResearch, PublishStatus } from '../../types/cms'

const EMPTY = {
  title: '',
  abstract: '',
  problem_statement: '',
  objectives: '',
  methodology: '',
  proposed_improvements: '',
  technologies: '',
  publication_status: 'Research in progress' as CmsResearch['publication_status'],
  publication_info: '',
  doi_or_link: '',
  paper_pdf_url: '',
  paper_media_id: null as string | null,
  display_order: 0,
  status: 'draft' as PublishStatus,
}

export function ResearchAdminPage() {
  const [items, setItems] = useState<CmsResearch[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CmsResearch | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsResearch | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setItems(await listRows<CmsResearch>('research', { orderBy: 'display_order' }))
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openEdit = (item: CmsResearch) => {
    setEditing(item)
    setForm({
      title: item.title,
      abstract: item.abstract,
      problem_statement: item.problem_statement,
      objectives: item.objectives.join('\n'),
      methodology: item.methodology,
      proposed_improvements: item.proposed_improvements,
      technologies: item.technologies.join(', '),
      publication_status: item.publication_status,
      publication_info: item.publication_info,
      doi_or_link: item.doi_or_link,
      paper_pdf_url: item.paper_pdf_url,
      paper_media_id: item.paper_media_id,
      display_order: item.display_order,
      status: item.status,
    })
    setModalOpen(true)
  }

  const handleUploadPdf = async (file: File) => {
    setUploading(true)
    try {
      const asset = await uploadMediaAsset(file, {
        folder: 'research',
        label: `${form.title || 'Research'} PDF`,
        kind: 'pdf',
      })
      setForm((p) => ({ ...p, paper_pdf_url: asset.public_url, paper_media_id: asset.id }))
      setToast({ type: 'success', message: 'Research PDF uploaded.' })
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
      title: form.title.trim(),
      abstract: form.abstract.trim(),
      problem_statement: form.problem_statement.trim(),
      objectives: splitLines(form.objectives),
      methodology: form.methodology.trim(),
      proposed_improvements: form.proposed_improvements.trim(),
      technologies: splitComma(form.technologies),
      publication_status: form.publication_status,
      publication_info: form.publication_info.trim(),
      doi_or_link: form.doi_or_link.trim(),
      paper_pdf_url: form.paper_pdf_url.trim(),
      paper_media_id: form.paper_media_id,
      display_order: form.display_order,
      status: form.status,
    }
    try {
      if (editing) {
        const u = await updateRow<CmsResearch>('research', editing.id, payload)
        setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
        setToast({ type: 'success', message: 'Research updated.' })
      } else {
        const c = await createRow<CmsResearch>('research', payload)
        setItems((p) => [...p, c])
        setToast({ type: 'success', message: 'Research added.' })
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
        title="Research Management"
        description="Manage research entries, abstracts, methodologies, publication status, DOI links, and PDFs."
        actions={
          <button type="button" onClick={() => { setEditing(null); setForm({ ...EMPTY, display_order: items.length + 1 }); setModalOpen(true) }} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912]">
            <Plus className="h-3.5 w-3.5" /> Add Research
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading...</div>
      ) : items.length === 0 ? (
        <AdminEmptyState message="No research entries yet." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-card p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="rounded-full border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] text-accent-secondary">{item.publication_status}</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.abstract}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={async () => {
                  try {
                    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
                    const u = await setRowStatus<CmsResearch>('research', item.id, next)
                    setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
                    setToast({ type: 'success', message: `Marked ${next}.` })
                  } catch (err: unknown) {
                    setToast({ type: 'error', message: err instanceof Error ? err.message : 'Status update failed.' })
                  }
                }} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-3 text-xs text-accent-secondary">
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

      <AdminModal open={modalOpen} title={editing ? 'Edit Research' : 'Add Research'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Research Title" required><input required className={adminInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></AdminField>
          <AdminField label="Abstract"><textarea rows={3} className={adminInputClass} value={form.abstract} onChange={(e) => setForm({ ...form, abstract: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Problem Statement"><textarea rows={2} className={adminInputClass} value={form.problem_statement} onChange={(e) => setForm({ ...form, problem_statement: e.target.value })} /></AdminField>
            <AdminField label="Methodology"><textarea rows={2} className={adminInputClass} value={form.methodology} onChange={(e) => setForm({ ...form, methodology: e.target.value })} /></AdminField>
          </div>
          <AdminField label="Objectives" hint="One per line."><textarea rows={2} className={adminInputClass} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} /></AdminField>
          <AdminField label="Proposed Improvements"><textarea rows={2} className={adminInputClass} value={form.proposed_improvements} onChange={(e) => setForm({ ...form, proposed_improvements: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Technologies" hint="Comma-separated."><input className={adminInputClass} value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} /></AdminField>
            <AdminField label="Publication Status">
              <select className={adminInputClass} value={form.publication_status} onChange={(e) => setForm({ ...form, publication_status: e.target.value as CmsResearch['publication_status'] })}>
                <option value="Research in progress">Research in progress</option>
                <option value="Manuscript completed">Manuscript completed</option>
                <option value="Submitted">Submitted</option>
                <option value="Accepted">Accepted</option>
                <option value="Published">Published</option>
              </select>
            </AdminField>
            <AdminField label="Publication Info"><input className={adminInputClass} value={form.publication_info} onChange={(e) => setForm({ ...form, publication_info: e.target.value })} /></AdminField>
            <AdminField label="DOI / Publication Link"><input type="url" className={adminInputClass} value={form.doi_or_link} onChange={(e) => setForm({ ...form, doi_or_link: e.target.value })} /></AdminField>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg p-3.5">
            <span className="truncate text-xs text-muted">{form.paper_pdf_url || 'No PDF uploaded'}</span>
            <FileUploadButton accept="application/pdf" label="Upload Research PDF" uploading={uploading} onFile={handleUploadPdf} />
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
            await deleteRow('research', deleteTarget.id)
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
