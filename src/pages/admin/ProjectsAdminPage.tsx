import { Edit2, Eye, EyeOff, Loader2, Plus, Star, Trash2 } from 'lucide-react'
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
import {
  createRow,
  deleteRow,
  listRows,
  setRowStatus,
  updateRow,
} from '../../services/cmsService'
import { uploadMediaAsset } from '../../services/storageService'
import type { CmsProject, CmsProjectScreenshot, PublishStatus } from '../../types/cms'

const EMPTY_PROJECT = {
  slug: '',
  title: '',
  description: '',
  categories: 'ai-ml',
  category_label: '',
  technologies: '',
  cover_image_url: '',
  cover_media_id: null as string | null,
  screenshots: [] as CmsProjectScreenshot[],
  github_url: '',
  live_url: '',
  is_featured: false,
  completion_status: 'Verification Pending' as CmsProject['completion_status'],
  visual_theme: 'default' as CmsProject['visual_theme'],
  overview: '',
  problem_statement: '',
  proposed_solution: '',
  architecture: '',
  implementation_details: '',
  key_features: '',
  challenges_faced: '',
  results_and_outcomes: '',
  disclaimer: '',
  assets_folder: 'public/projects/',
  display_order: 0,
  status: 'draft' as PublishStatus,
}

export function ProjectsAdminPage() {
  const [items, setItems] = useState<CmsProject[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<CmsProject | null>(null)
  const [previewProject, setPreviewProject] = useState<CmsProject | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_PROJECT)
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingShot, setUploadingShot] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsProject | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const rows = await listRows<CmsProject>('projects', { orderBy: 'display_order' })
      setItems(rows)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load projects.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_PROJECT, display_order: items.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (item: CmsProject) => {
    setEditing(item)
    setForm({
      slug: item.slug,
      title: item.title,
      description: item.description,
      categories: item.categories.join(', '),
      category_label: item.category_label,
      technologies: item.technologies.join(', '),
      cover_image_url: item.cover_image_url,
      cover_media_id: item.cover_media_id,
      screenshots: item.screenshots ?? [],
      github_url: item.github_url,
      live_url: item.live_url,
      is_featured: item.is_featured,
      completion_status: item.completion_status,
      visual_theme: item.visual_theme,
      overview: item.overview,
      problem_statement: item.problem_statement,
      proposed_solution: item.proposed_solution,
      architecture: item.architecture,
      implementation_details: item.implementation_details,
      key_features: item.key_features.join('\n'),
      challenges_faced: item.challenges_faced,
      results_and_outcomes: item.results_and_outcomes,
      disclaimer: item.disclaimer,
      assets_folder: item.assets_folder,
      display_order: item.display_order,
      status: item.status,
    })
    setModalOpen(true)
  }

  const handleUploadCover = async (file: File) => {
    setUploadingCover(true)
    try {
      const asset = await uploadMediaAsset(file, {
        folder: 'projects',
        label: `${form.title || 'Project'} cover`,
        kind: 'image',
      })
      setForm((prev) => ({ ...prev, cover_image_url: asset.public_url, cover_media_id: asset.id }))
      setToast({ type: 'success', message: 'Cover image uploaded.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploadingCover(false)
    }
  }

  const handleUploadScreenshot = async (file: File) => {
    setUploadingShot(true)
    try {
      const asset = await uploadMediaAsset(file, {
        folder: 'projects',
        label: `${form.title || 'Project'} screenshot`,
        kind: 'image',
      })
      setForm((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, { src: asset.public_url, caption: file.name }],
      }))
      setToast({ type: 'success', message: 'Screenshot added.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploadingShot(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    const slug =
      form.slug.trim() ||
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

    const payload = {
      slug,
      title: form.title.trim(),
      description: form.description.trim(),
      categories: splitComma(form.categories),
      category_label: form.category_label.trim(),
      technologies: splitComma(form.technologies),
      cover_image_url: form.cover_image_url.trim(),
      cover_media_id: form.cover_media_id,
      screenshots: form.screenshots,
      github_url: form.github_url.trim(),
      live_url: form.live_url.trim(),
      is_featured: form.is_featured,
      completion_status: form.completion_status,
      visual_theme: form.visual_theme,
      overview: form.overview.trim(),
      problem_statement: form.problem_statement.trim(),
      proposed_solution: form.proposed_solution.trim(),
      architecture: form.architecture.trim(),
      implementation_details: form.implementation_details.trim(),
      key_features: splitLines(form.key_features),
      challenges_faced: form.challenges_faced.trim(),
      results_and_outcomes: form.results_and_outcomes.trim(),
      disclaimer: form.disclaimer.trim(),
      assets_folder: form.assets_folder.trim(),
      display_order: form.display_order,
      status: form.status,
    }

    try {
      if (editing) {
        const updated = await updateRow<CmsProject>('projects', editing.id, payload)
        setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
        setToast({ type: 'success', message: 'Project updated.' })
      } else {
        const created = await createRow<CmsProject>('projects', payload)
        setItems((prev) => [...prev, created])
        setToast({ type: 'success', message: 'Project created.' })
      }
      setModalOpen(false)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (item: CmsProject) => {
    const next: PublishStatus = item.status === 'published' ? 'draft' : 'published'
    try {
      const updated = await setRowStatus<CmsProject>('projects', item.id, next)
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
      setToast({ type: 'success', message: `Project ${next}.` })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Update failed.' })
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteRow('projects', deleteTarget.id)
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id))
      setDeleteTarget(null)
      setToast({ type: 'success', message: 'Project deleted.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setDeleting(false)
    }
  }

  const filtered = items.filter((p) =>
    !search.trim()
      ? true
      : `${p.title} ${p.description} ${p.technologies.join(' ')}`
          .toLowerCase()
          .includes(search.toLowerCase()),
  )

  return (
    <div>
      <AdminPageHeader
        title="Projects Management"
        description="Create, preview drafts, upload screenshots, feature, publish/unpublish, and delete portfolio projects."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#0B0912] hover:bg-accent-secondary"
          >
            <Plus className="h-3.5 w-3.5" /> New Project
          </button>
        }
      />

      <div className="mb-5">
        <input
          type="search"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${adminInputClass} max-w-sm`}
        />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading projects...
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState message="No projects found." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-2xl border border-border-subtle bg-card p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} />
                    {item.is_featured ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent-secondary">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">{item.description}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.technologies.slice(0, 4).map((t) => (
                  <span key={t} className="rounded bg-bg px-2 py-0.5 font-mono text-[10px] text-muted">
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
                <button type="button" onClick={() => setPreviewProject(item)} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-subtle bg-bg px-3 text-xs text-foreground hover:border-border-strong">
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                <button type="button" onClick={() => openEdit(item)} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-subtle bg-bg px-3 text-xs text-foreground hover:border-border-strong">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                <button type="button" onClick={() => toggleStatus(item)} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-strong bg-accent-soft px-3 text-xs text-accent-secondary">
                  {item.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {item.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-xs text-rose-400 hover:bg-rose-500/20">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rich Project Editor Modal */}
      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Project' : 'Create Project'}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Project Title" required>
              <input required className={adminInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </AdminField>
            <AdminField label="Slug" hint="Auto-generated if left blank.">
              <input className={adminInputClass} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </AdminField>
            <AdminField label="Category Label">
              <input className={adminInputClass} value={form.category_label} onChange={(e) => setForm({ ...form, category_label: e.target.value })} placeholder="AI / ML · Federated Learning" />
            </AdminField>
            <AdminField label="Filter Categories" hint="Comma-separated: ai-ml, data-science, data-analytics, generative-ai, full-stack">
              <input className={adminInputClass} value={form.categories} onChange={(e) => setForm({ ...form, categories: e.target.value })} />
            </AdminField>
          </div>

          <AdminField label="Short Description">
            <textarea rows={2} className={adminInputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </AdminField>

          <AdminField label="Technologies" hint="Comma-separated">
            <input className={adminInputClass} value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} />
          </AdminField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="GitHub URL">
              <input type="url" className={adminInputClass} value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
            </AdminField>
            <AdminField label="Live Demo URL">
              <input type="url" className={adminInputClass} value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} />
            </AdminField>
          </div>

          {/* Uploads */}
          <div className="grid gap-4 rounded-xl border border-border-subtle bg-bg p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">Cover Image</p>
              {form.cover_image_url ? (
                <img src={form.cover_image_url} alt="Cover preview" className="aspect-[16/10] w-full rounded-lg border border-border-subtle object-cover" />
              ) : null}
              <FileUploadButton accept="image/*" label="Upload Cover" uploading={uploadingCover} onFile={handleUploadCover} />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">Screenshots ({form.screenshots.length})</p>
              <div className="space-y-1.5">
                {form.screenshots.map((shot, idx) => (
                  <div key={`${shot.src}-${idx}`} className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-card px-2.5 py-1.5 text-xs">
                    <span className="truncate text-muted">{shot.caption}</span>
                    <button type="button" onClick={() => setForm((p) => ({ ...p, screenshots: p.screenshots.filter((_, i) => i !== idx) }))} className="cursor-pointer text-rose-400">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <FileUploadButton accept="image/*" label="Add Screenshot" uploading={uploadingShot} onFile={handleUploadScreenshot} />
            </div>
          </div>

          {/* Rich Details */}
          <AdminField label="Overview">
            <textarea rows={2} className={adminInputClass} value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} />
          </AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Problem Statement">
              <textarea rows={2} className={adminInputClass} value={form.problem_statement} onChange={(e) => setForm({ ...form, problem_statement: e.target.value })} />
            </AdminField>
            <AdminField label="Proposed Solution">
              <textarea rows={2} className={adminInputClass} value={form.proposed_solution} onChange={(e) => setForm({ ...form, proposed_solution: e.target.value })} />
            </AdminField>
            <AdminField label="Architecture">
              <textarea rows={2} className={adminInputClass} value={form.architecture} onChange={(e) => setForm({ ...form, architecture: e.target.value })} />
            </AdminField>
            <AdminField label="Implementation Details">
              <textarea rows={2} className={adminInputClass} value={form.implementation_details} onChange={(e) => setForm({ ...form, implementation_details: e.target.value })} />
            </AdminField>
          </div>
          <AdminField label="Key Features" hint="One feature per line.">
            <textarea rows={3} className={adminInputClass} value={form.key_features} onChange={(e) => setForm({ ...form, key_features: e.target.value })} />
          </AdminField>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Challenges Faced">
              <textarea rows={2} className={adminInputClass} value={form.challenges_faced} onChange={(e) => setForm({ ...form, challenges_faced: e.target.value })} />
            </AdminField>
            <AdminField label="Results & Outcomes">
              <textarea rows={2} className={adminInputClass} value={form.results_and_outcomes} onChange={(e) => setForm({ ...form, results_and_outcomes: e.target.value })} />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <AdminField label="Completion Status">
              <select className={adminInputClass} value={form.completion_status} onChange={(e) => setForm({ ...form, completion_status: e.target.value as CmsProject['completion_status'] })}>
                <option value="Verification Pending">Verification Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Concept / Planned">Concept / Planned</option>
              </select>
            </AdminField>
            <AdminField label="Publish Status">
              <select className={adminInputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </AdminField>
            <AdminField label="Order">
              <input type="number" className={adminInputClass} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} />
            </AdminField>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                Featured Project
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-border-subtle pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 cursor-pointer rounded-lg border border-border-subtle bg-card px-4 text-xs text-foreground">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-5 text-xs font-semibold text-[#0B0912]">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {editing ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Draft Preview Modal */}
      <AdminModal
        open={Boolean(previewProject)}
        title={`Draft Preview — ${previewProject?.title ?? ''}`}
        onClose={() => setPreviewProject(null)}
        maxWidth="max-w-2xl"
      >
        {previewProject ? (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <StatusBadge status={previewProject.status} />
              <span className="font-mono text-xs text-accent-secondary">
                {previewProject.status === 'draft'
                  ? 'Not visible to public visitors'
                  : 'Visible on public portfolio'}
              </span>
            </div>
            {previewProject.cover_image_url ? (
              <img src={previewProject.cover_image_url} alt={previewProject.title} className="aspect-[16/10] w-full rounded-xl object-cover" />
            ) : null}
            <p className="text-muted">{previewProject.overview || previewProject.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {previewProject.technologies.map((t) => (
                <span key={t} className="rounded-md border border-border-strong bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-foreground">
                  {t}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemLabel={deleteTarget?.title ?? ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
