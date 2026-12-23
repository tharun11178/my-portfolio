import { requireSupabase, STORAGE_BUCKET } from '../lib/supabase'
import type { CmsMediaAsset, MediaFolder, PublishStatus } from '../types/cms'

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
] as const

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export function validateUploadFile(
  file: File,
  kind: 'any' | 'image' | 'pdf' = 'any',
): string | null {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File exceeds 10 MB limit (${(file.size / 1024 / 1024).toFixed(1)} MB).`
  }

  if (kind === 'image' && !file.type.startsWith('image/')) {
    return 'Please select a valid image file (JPEG, PNG, WebP, or SVG).'
  }

  if (kind === 'pdf' && file.type !== 'application/pdf') {
    return 'Please select a valid PDF file.'
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
    return 'Unsupported file type. Allowed: JPEG, PNG, WebP, SVG, and PDF.'
  }

  return null
}

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function uploadMediaAsset(
  file: File,
  options: {
    folder: MediaFolder
    label?: string
    status?: PublishStatus
    isActiveResume?: boolean
    kind?: 'any' | 'image' | 'pdf'
  },
): Promise<CmsMediaAsset> {
  const validationError = validateUploadFile(file, options.kind ?? 'any')
  if (validationError) {
    throw new Error(validationError)
  }

  const client = requireSupabase()
  const safeName = sanitizeFileName(file.name) || 'asset'
  const storagePath = `${options.folder}/${Date.now()}-${safeName}`

  const { error: uploadError } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`)
  }

  const {
    data: { publicUrl },
  } = client.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath)

  // If setting as active resume, unset any previously active resume first
  if (options.folder === 'resumes' && options.isActiveResume) {
    await client
      .from('media_assets')
      .update({ is_active_resume: false })
      .eq('folder', 'resumes')
      .eq('is_active_resume', true)
  }

  const { data, error: dbError } = await client
    .from('media_assets')
    .insert({
      label: options.label?.trim() || file.name,
      bucket: STORAGE_BUCKET,
      storage_path: storagePath,
      public_url: publicUrl,
      folder: options.folder,
      mime_type: file.type,
      size_bytes: file.size,
      status: options.status ?? 'published',
      is_active_resume: Boolean(options.isActiveResume),
    })
    .select()
    .single()

  if (dbError) {
    // Clean up orphaned storage file if metadata insert fails
    await client.storage.from(STORAGE_BUCKET).remove([storagePath])
    throw new Error(`Failed to record media metadata: ${dbError.message}`)
  }

  return data as CmsMediaAsset
}

export async function deleteMediaAsset(asset: CmsMediaAsset): Promise<void> {
  const client = requireSupabase()

  const { error: storageError } = await client.storage
    .from(asset.bucket || STORAGE_BUCKET)
    .remove([asset.storage_path])

  if (storageError) {
    throw new Error(`Storage delete failed: ${storageError.message}`)
  }

  const { error: dbError } = await client
    .from('media_assets')
    .delete()
    .eq('id', asset.id)

  if (dbError) {
    throw new Error(`Database delete failed: ${dbError.message}`)
  }
}

export async function setActiveResumeAsset(assetId: string): Promise<CmsMediaAsset> {
  const client = requireSupabase()

  const { error: resetError } = await client
    .from('media_assets')
    .update({ is_active_resume: false })
    .eq('folder', 'resumes')
    .eq('is_active_resume', true)

  if (resetError) {
    throw new Error(`Failed to deactivate previous resume: ${resetError.message}`)
  }

  const { data, error } = await client
    .from('media_assets')
    .update({ is_active_resume: true, status: 'published' })
    .eq('id', assetId)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to activate resume: ${error.message}`)
  }

  const resume = data as CmsMediaAsset

  // Also sync active resume URL on the primary profile record
  await client
    .from('profiles')
    .update({
      active_resume_url: resume.public_url,
      active_resume_media_id: resume.id,
    })
    .eq('slug', 'primary')

  return resume
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
