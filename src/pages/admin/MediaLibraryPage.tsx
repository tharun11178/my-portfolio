import { Check, Copy, ExternalLink, FileText, Loader2, Lock, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  AdminEmptyState,
  adminInputClass,
  AdminPageHeader,
  AdminToast,
  ConfirmDeleteModal,
  FileUploadButton,
} from '../../components/admin/AdminUi'
import { listRows, updateRow } from '../../services/cmsService'
import {
  createSignedMediaUrl,
  deleteMediaAsset,
  formatFileSize,
  isPrivateBucket,
  uploadMediaAsset,
} from '../../services/storageService'
import { type CmsMediaAsset, MEDIA_FOLDERS, type MediaFolder } from '../../types/cms'

export function MediaLibraryPage() {
  const [assets, setAssets] = useState<CmsMediaAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [folder, setFolder] = useState<'all' | MediaFolder>('all')
  const [uploadFolder, setUploadFolder] = useState<MediaFolder>('general')
  const [uploading, setUploading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CmsMediaAsset | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const rows = await listRows<CmsMediaAsset>('media_assets', {
        orderBy: 'created_at',
        ascending: false,
      })
      setAssets(rows)
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load media.' })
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
      const created = await uploadMediaAsset(file, {
        folder: uploadFolder,
        label: file.name,
      })
      setAssets((prev) => [created, ...prev])
      setToast({ type: 'success', message: 'File uploaded to Supabase Storage.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  const handleRename = async (asset: CmsMediaAsset, label: string) => {
    const trimmed = label.trim()
    if (!trimmed || trimmed === asset.label) return
    try {
      const updated = await updateRow<CmsMediaAsset>('media_assets', asset.id, { label: trimmed })
      setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setToast({ type: 'success', message: 'Display label updated.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Rename failed.' })
    }
  }

  const openPrivateAsset = async (asset: CmsMediaAsset) => {
    try {
      const signed = await createSignedMediaUrl(asset, 300)
      window.open(signed, '_blank', 'noopener,noreferrer')
    } catch (err: unknown) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to open private file.',
      })
    }
  }

  const copyUrl = async (asset: CmsMediaAsset) => {
    if (!asset.public_url) {
      setToast({
        type: 'error',
        message: 'Private asset has no permanent public URL. Use "Open (Signed)" instead.',
      })
      return
    }
    try {
      await navigator.clipboard.writeText(asset.public_url)
      setCopiedId(asset.id)
      window.setTimeout(() => setCopiedId(null), 1800)
    } catch {
      setToast({ type: 'error', message: 'Could not copy URL.' })
    }
  }

  const filtered = folder === 'all' ? assets : assets.filter((a) => a.folder === folder)

  return (
    <div>
      <AdminPageHeader
        title="Media Library"
        description="Upload, preview, organize, rename, reuse, and remove images and PDFs stored in Supabase Storage (10 MB max per file)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as MediaFolder)}
              className={`${adminInputClass} h-9 w-36 py-1 text-xs`}
              aria-label="Target folder"
            >
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <FileUploadButton
              accept="image/*,application/pdf"
              label="Upload Asset"
              uploading={uploading}
              onFile={handleUpload}
            />
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-1.5">
        {(['all', ...MEDIA_FOLDERS] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              folder === f
                ? 'border-border-strong bg-accent-soft text-accent-secondary'
                : 'border-border-subtle bg-card text-muted hover:text-foreground'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading assets...
        </div>
      ) : filtered.length === 0 ? (
        <AdminEmptyState message="No media assets in this folder yet." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const isImage = asset.mime_type.startsWith('image/')
            const isPrivate = isPrivateBucket(asset.bucket) || !asset.public_url
            return (
              <div key={asset.id} className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
                <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-border-subtle bg-bg">
                  {isPrivate ? (
                    <div className="text-center">
                      <Lock className="mx-auto h-8 w-8 text-accent-secondary" aria-hidden="true" />
                      <p className="mt-1.5 font-mono text-[10px] text-muted uppercase">
                        Private Asset ({asset.bucket})
                      </p>
                    </div>
                  ) : isImage ? (
                    <img src={asset.public_url} alt={asset.label} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <FileText className="mx-auto h-9 w-9 text-accent-secondary" />
                      <p className="mt-1 font-mono text-[10px] text-muted uppercase">PDF Document</p>
                    </div>
                  )}
                </div>
                <div className="space-y-2.5 p-4">
                  <input
                    defaultValue={asset.label}
                    onBlur={(e) => void handleRename(asset, e.target.value)}
                    aria-label="Asset display label"
                    className="w-full rounded-lg border border-transparent bg-bg px-2 py-1 text-xs font-medium text-foreground focus:border-accent focus:outline-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-muted">
                    <span className="capitalize">{asset.folder} · {asset.bucket}</span>
                    <span className="font-mono">{formatFileSize(asset.size_bytes)}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {isPrivate ? (
                      <button
                        type="button"
                        onClick={() => void openPrivateAsset(asset)}
                        className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-border-strong bg-accent-soft text-xs text-accent-secondary hover:bg-accent/20"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Open (Signed)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void copyUrl(asset)}
                        className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-border-subtle bg-bg text-xs text-foreground hover:border-border-strong"
                      >
                        {copiedId === asset.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedId === asset.id ? 'Copied' : 'Copy URL'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-rose-400"
                      aria-label={`Delete ${asset.label}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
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
            setAssets((p) => p.filter((x) => x.id !== deleteTarget.id))
            setDeleteTarget(null)
            setToast({ type: 'success', message: 'Asset deleted.' })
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
