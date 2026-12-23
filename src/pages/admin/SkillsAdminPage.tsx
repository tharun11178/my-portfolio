import { ArrowDown, ArrowUp, Edit2, Eye, EyeOff, Loader2, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import {
  AdminEmptyState,
  AdminField,
  adminInputClass,
  AdminModal,
  AdminPageHeader,
  AdminToast,
  ConfirmDeleteModal,
  StatusBadge,
} from '../../components/admin/AdminUi'
import {
  createRow,
  deleteRow,
  listRows,
  setRowStatus,
  updateRow,
} from '../../services/cmsService'
import {
  CMS_SKILL_CATEGORIES,
  type CmsSkill,
  type CmsSkillCategory,
  type PublishStatus,
} from '../../types/cms'

const EMPTY_SKILL = {
  name: '',
  category: 'AI/ML' as CmsSkillCategory,
  proficiency: 'unassigned' as CmsSkill['proficiency'],
  icon: 'code',
  display_order: 0,
  status: 'published' as PublishStatus,
}

export function SkillsAdminPage() {
  const [items, setItems] = useState<CmsSkill[]>([])
  const [loading, setLoading] = useState(true)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<CmsSkill | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_SKILL)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsSkill | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const rows = await listRows<CmsSkill>('skills', { orderBy: 'display_order' })
      setItems(rows)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load skills.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_SKILL, display_order: items.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (item: CmsSkill) => {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      proficiency: item.proficiency,
      icon: item.icon,
      display_order: item.display_order,
      status: item.status,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try {
      if (editing) {
        const updated = await updateRow<CmsSkill>('skills', editing.id, form)
        setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
        setToast({ type: 'success', message: 'Skill updated.' })
      } else {
        const created = await createRow<CmsSkill>('skills', form)
        setItems((prev) => [...prev, created])
        setToast({ type: 'success', message: 'Skill created.' })
      }
      setModalOpen(false)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (item: CmsSkill) => {
    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
    try {
      const updated = await setRowStatus<CmsSkill>('skills', item.id, next)
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
      setToast({ type: 'success', message: `Skill marked ${next}.` })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Status update failed.' })
    }
  }

  const moveOrder = async (item: CmsSkill, delta: number) => {
    try {
      const updated = await updateRow<CmsSkill>('skills', item.id, {
        display_order: item.display_order + delta,
      })
      setItems((prev) =>
        prev
          .map((x) => (x.id === updated.id ? updated : x))
          .sort((a, b) => a.display_order - b.display_order),
      )
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Reorder failed.' })
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteRow('skills', deleteTarget.id)
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
      setDeleteTarget(null)
      setToast({ type: 'success', message: 'Skill deleted.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setDeleting(false)
    }
  }

  const filtered = items.filter((s) => {
    if (filterCategory !== 'all' && s.category !== filterCategory) return false
    if (search.trim() && !s.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div>
      <AdminPageHeader
        title="Skills Management"
        description="Add, edit, classify proficiency, reorder, publish/unpublish, or remove technical skills."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912] hover:bg-accent-secondary"
          >
            <Plus className="h-3.5 w-3.5" /> Add Skill
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${adminInputClass} max-w-xs`}
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className={`${adminInputClass} max-w-xs`}
        >
          <option value="all">All Categories ({items.length})</option>
          {CMS_SKILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading skills...
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState message="No skills match your current filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-card">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-border-subtle bg-bg-elevated/80 text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Skill</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Proficiency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-card-hover/50">
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => moveOrder(item, -1)} className="cursor-pointer rounded p-1 hover:bg-bg" aria-label="Move up">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <span>{item.display_order}</span>
                      <button type="button" onClick={() => moveOrder(item, 1)} className="cursor-pointer rounded p-1 hover:bg-bg" aria-label="Move down">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">{item.name}</td>
                  <td className="px-4 py-3 text-xs text-muted">{item.category}</td>
                  <td className="px-4 py-3 font-mono text-xs text-accent-secondary">{item.proficiency}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => toggleStatus(item)} title={item.status === 'published' ? 'Unpublish' : 'Publish'} className="cursor-pointer rounded-lg border border-border-subtle bg-bg p-1.5 text-muted hover:text-foreground">
                        {item.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button type="button" onClick={() => openEdit(item)} title="Edit" className="cursor-pointer rounded-lg border border-border-subtle bg-bg p-1.5 text-muted hover:text-foreground">
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(item)} title="Delete" className="cursor-pointer rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal open={modalOpen} title={editing ? 'Edit Skill' : 'Add Skill'} onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Skill Name" required>
            <input required className={adminInputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Category">
              <select className={adminInputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CmsSkillCategory })}>
                {CMS_SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </AdminField>
            <AdminField label="Proficiency">
              <select className={adminInputClass} value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value as CmsSkill['proficiency'] })}>
                <option value="unassigned">Unassigned</option>
                <option value="comfortable">Comfortable using</option>
                <option value="familiar">Familiar with</option>
                <option value="learning">Currently learning</option>
              </select>
            </AdminField>
            <AdminField label="Icon Key" hint="code, brain, chart, layout, server, database, wrench">
              <input className={adminInputClass} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            </AdminField>
            <AdminField label="Display Order">
              <input type="number" className={adminInputClass} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} />
            </AdminField>
          </div>
          <AdminField label="Visibility">
            <select className={adminInputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </AdminField>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 cursor-pointer rounded-lg border border-border-subtle bg-card px-4 text-xs text-foreground">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912]">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? 'Update Skill' : 'Create Skill'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemLabel={deleteTarget?.name ?? ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
