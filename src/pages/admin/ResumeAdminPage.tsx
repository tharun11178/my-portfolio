import { CheckCircle2, ExternalLink, FileText, Loader2, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminToast,
  ConfirmDeleteModal,
  FileUploadButton,
} from '../../components/admin/AdminUi'
import { requireSupabase } from '../../lib/supabase'
import {
  deleteMediaAsset,
  formatFileSize,
  setActiveResumeAsset,
  uploadMediaAsset,
} from '../../services/storageService'
import type { CmsMediaAsset } from '../../types/cms'

export function ResumeAdminPage() {
  const [resumes, setResumes] = useState<CmsMediaAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CmsMediaAsset | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const client = requireSupabase()
      const { data, error } = await client
        .from('media_assets')
        .select('*')
        .eq('folder', 'resumes')
        .order('created_at', { ascending: false })
      if (error) throw error
      setResumes((data ?? []) as CmsMediaAsset[])
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load resumes.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleUpload = async (file: File) => {
    setUploading(true)
    try {
      const asset = await uploadMediaAsset(file, {
        folder: 'resumes',
        label: file.name,
        kind: 'pdf',
        isActiveResume: resumes.length === 0,
      })
      if (asset.is_active_resume) {
        await setActiveResumeAsset(asset.id)
      }
      await load()
      setToast({ type: 'success', message: 'Resume PDF uploaded.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  const handleSetActive = async (asset: CmsMediaAsset) => {
    try {
      await setActiveResumeAsset(asset.id)
      await load()
      setToast({ type: 'success', message: `"${asset.label}" is now the active public resume.` })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to activate.' })
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Resume Management"
        description="Upload PDF resumes, replace outdated files, and choose the single active resume served on the public site."
        actions={
          <FileUploadButton
            accept="application/pdf"
            label="Upload New Resume PDF"
            uploading={uploading}
            onFile={handleUpload}
          />
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading resumes...
        </div>
      ) : resumes.length === 0 ? (
        <AdminEmptyState message="No uploaded resumes in Supabase Storage yet. Upload your real PDF above (the public site falls back to /resume.pdf until an active resume is set)." />
      ) : (
        <div className="space-y-3">
          {resumes.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-card p-5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-accent-soft text-accent-secondary">
                  <FileText className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-display text-base font-bold text-foreground">
                      {asset.label}
                    </h3>
                    {asset.is_active_resume ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 uppercase">
                        <CheckCircle2 className="h-3 w-3" /> Active Resume
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    {formatFileSize(asset.size_bytes)} · Uploaded{' '}
                    {new Date(asset.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={asset.public_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-subtle bg-bg px-3 text-xs text-foreground hover:border-border-strong"
                >
                  Open PDF <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {!asset.is_active_resume ? (
                  <button
                    type="button"
                    onClick={() => handleSetActive(asset)}
                    className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border-strong bg-accent-soft px-3 text-xs font-medium text-accent-secondary"
                  >
                    Set Active
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(asset)}
                  className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemLabel={deleteTarget?.label ?? ''}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          setDeleting(true)
          try {
            await deleteMediaAsset(deleteTarget)
            setResumes((p) => p.filter((x) => x.id !== deleteTarget.id))
            setDeleteTarget(null)
            setToast({ type: 'success', message: 'Resume deleted from Storage.' })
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
