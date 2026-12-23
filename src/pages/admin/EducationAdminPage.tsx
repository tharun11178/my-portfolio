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
  splitComma,
  splitLines,
  StatusBadge,
} from '../../components/admin/AdminUi'
import { createRow, deleteRow, listRows, setRowStatus, updateRow } from '../../services/cmsService'
import type { CmsEducation, PublishStatus } from '../../types/cms'

const EMPTY = {
  degree: '',
  full_degree: '',
  institution: '',
  graduation_year: '',
  cgpa: '',
  coursework: '',
  relevant_subjects: '',
  academic_achievements: '',
  display_order: 0,
  status: 'draft' as PublishStatus,
}

export function EducationAdminPage() {
  const [items, setItems] = useState<CmsEducation[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CmsEducation | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsEducation | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setItems(await listRows<CmsEducation>('education', { orderBy: 'display_order' }))
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openEdit = (item: CmsEducation) => {
    setEditing(item)
    setForm({
      degree: item.degree,
      full_degree: item.full_degree,
      institution: item.institution,
      graduation_year: item.graduation_year,
      cgpa: item.cgpa,
      coursework: item.coursework.join(', '),
      relevant_subjects: item.relevant_subjects.join(', '),
      academic_achievements: item.academic_achievements.join('\n'),
      display_order: item.display_order,
      status: item.status,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      degree: form.degree.trim(),
      full_degree: form.full_degree.trim(),
      institution: form.institution.trim(),
      graduation_year: form.graduation_year.trim(),
      cgpa: form.cgpa.trim(),
      coursework: splitComma(form.coursework),
      relevant_subjects: splitComma(form.relevant_subjects),
      academic_achievements: splitLines(form.academic_achievements),
      display_order: form.display_order,
      status: form.status,
    }
    try {
      if (editing) {
        const u = await updateRow<CmsEducation>('education', editing.id, payload)
        setItems((p) => p.map((x) => (x.id === u.id ? u : x)))
        setToast({ type: 'success', message: 'Education updated.' })
      } else {
        const c = await createRow<CmsEducation>('education', payload)
        setItems((p) => [...p, c])
        setToast({ type: 'success', message: 'Education added.' })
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
        title="Education Management"
        description="Manage degrees, institution details, CGPA, coursework, and academic achievements."
        actions={
          <button type="button" onClick={() => { setEditing(null); setForm({ ...EMPTY, display_order: items.length + 1 }); setModalOpen(true) }} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912]">
            <Plus className="h-3.5 w-3.5" /> Add Education
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading...</div>
      ) : items.length === 0 ? (
        <AdminEmptyState message="No education records yet." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-card p-5">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="font-mono text-xs text-accent-secondary">Class of {item.graduation_year}</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-foreground">{item.degree}</h3>
                <p className="text-sm text-muted">{item.institution}{item.cgpa ? ` · CGPA: ${item.cgpa}` : ''}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={async () => {
                  try {
                    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
                    const u = await setRowStatus<CmsEducation>('education', item.id, next)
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

      <AdminModal open={modalOpen} title={editing ? 'Edit Education' : 'Add Education'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Degree" required><input required className={adminInputClass} value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} /></AdminField>
          <AdminField label="Specialization / Full Title"><input className={adminInputClass} value={form.full_degree} onChange={(e) => setForm({ ...form, full_degree: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField label="Institution" required><input required className={adminInputClass} value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} /></AdminField>
            <AdminField label="Graduation Year" required><input required className={adminInputClass} value={form.graduation_year} onChange={(e) => setForm({ ...form, graduation_year: e.target.value })} /></AdminField>
            <AdminField label="CGPA"><input className={adminInputClass} value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} /></AdminField>
          </div>
          <AdminField label="Coursework" hint="Comma-separated."><input className={adminInputClass} value={form.coursework} onChange={(e) => setForm({ ...form, coursework: e.target.value })} /></AdminField>
          <AdminField label="Relevant Subjects" hint="Comma-separated."><input className={adminInputClass} value={form.relevant_subjects} onChange={(e) => setForm({ ...form, relevant_subjects: e.target.value })} /></AdminField>
          <AdminField label="Academic Achievements" hint="One per line."><textarea rows={3} className={adminInputClass} value={form.academic_achievements} onChange={(e) => setForm({ ...form, academic_achievements: e.target.value })} /></AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Status"><select className={adminInputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}><option value="draft">Draft</option><option value="published">Published</option></select></AdminField>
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
        itemLabel={deleteTarget?.degree ?? ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          try {
            await deleteRow('education', deleteTarget.id)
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
