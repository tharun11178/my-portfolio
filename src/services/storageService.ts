import { requireSupabase, STORAGE_BUCKET } from '../lib/supabase'
import type { CmsMediaAsset, MediaFolder, PublishStatus } from '../types/cms'

export interface BucketPolicy {
  bucket: string
  isPublic: boolean
  maxBytes: number
  allowedMimeTypes: readonly string[]
}

/**
 * Mirrors `supabase/migrations/001_portfolio_cms_schema.sql` and
 * `supabase/migrations/003_storage_buckets_and_hardening.sql`.
 *
 * `certificates` is intentionally PRIVATE: public visitors cannot browse or
 * read arbitrary certificate files without a short-lived signed URL.
 */
export const FOLDER_BUCKET_POLICIES: Record<MediaFolder, BucketPolicy> = {
  profile: {
    bucket: 'profile-images',
    isPublic: true,
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  projects: {
    bucket: 'project-images',
    isPublic: true,
    maxBytes: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  certificates: {
    bucket: 'certificates',
    isPublic: false, // PRIVATE bucket
    maxBytes: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },
  research: {
    bucket: 'research-papers',
    isPublic: true,
    maxBytes: 20 * 1024 * 1024, // 20 MB
    allowedMimeTypes: ['application/pdf'],
  },
  resumes: {
    bucket: 'resumes',
    isPublic: true,
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ['application/pdf'],
  },
  general: {
    bucket: STORAGE_BUCKET,
    isPublic: true,
    maxBytes: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },
}

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB default

export function isPrivateBucket(bucket: string): boolean {
  return bucket === 'certificates'
}

export function validateUploadFile(
  file: File,
  kind: 'any' | 'image' | 'pdf' = 'any',
  folder?: MediaFolder,
): string | null {
  const policy = folder ? FOLDER_BUCKET_POLICIES[folder] : null
  const maxBytes = policy?.maxBytes ?? MAX_FILE_SIZE_BYTES
  const allowed = policy?.allowedMimeTypes ?? ALLOWED_MIME_TYPES

  if (file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(0)
    return `File exceeds ${maxMb} MB limit for "${folder ?? 'uploads'}" (${(file.size / 1024 / 1024).toFixed(1)} MB).`
  }

  if (kind === 'image' && !file.type.startsWith('image/')) {
    return 'Please select a valid image file (JPEG, PNG, or WebP).'
  }

  if (kind === 'pdf' && file.type !== 'application/pdf') {
    return 'Please select a valid PDF file.'
  }

  if (!allowed.includes(file.type)) {
    return `Unsupported file type (${file.type || 'unknown'}). Allowed: JPEG, PNG, WebP, and PDF (restricted by folder).`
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
  const validationError = validateUploadFile(file, options.kind ?? 'any', options.folder)
  if (validationError) {
    throw new Error(validationError)
  }

  const client = requireSupabase()
  const policy = FOLDER_BUCKET_POLICIES[options.folder]
  const targetBucket = policy.bucket
  const safeName = sanitizeFileName(file.name) || 'asset'
  const storagePath = `${options.folder}/${Date.now()}-${safeName}`

  const { error: uploadError } = await client.storage
    .from(targetBucket)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    throw new Error(`Storage upload failed (${targetBucket}): ${uploadError.message}`)
  }

  // For private buckets, store an empty public_url so unauthenticated visitors never receive a public URL.
  // Admin previews use short-lived signed URLs via `createSignedMediaUrl`.
  const publicUrl = policy.isPublic
    ? client.storage.from(targetBucket).getPublicUrl(storagePath).data.publicUrl
    : ''

  if (options.folder === 'resumes' && options.isActiveResume) {
    const { error: resetError } = await client
      .from('media_assets')
      .update({ is_active_resume: false })
      .eq('folder', 'resumes')
      .eq('is_active_resume', true)
    if (resetError) {
      await client.storage.from(targetBucket).remove([storagePath])
      throw new Error(`Failed to deactivate previous resume: ${resetError.message}`)
    }
  }

  const { data, error: dbError } = await client
    .from('media_assets')
    .insert({
      label: options.label?.trim() || file.name,
      bucket: targetBucket,
      storage_path: storagePath,
      public_url: publicUrl,
      folder: options.folder,
      mime_type: file.type,
      size_bytes: file.size,
      status: options.status ?? (policy.isPublic ? 'published' : 'draft'),
      is_active_resume: Boolean(options.isActiveResume),
    })
    .select()
    .single()

  if (dbError) {
    await client.storage.from(targetBucket).remove([storagePath])
    throw new Error(`Failed to record media metadata: ${dbError.message}`)
  }

  try {
    window.sessionStorage.removeItem('tharun-portfolio-public-cms-v1')
  } catch {
    // Ignore storage errors
  }

  return data as CmsMediaAsset
}

/**
 * Generates a short-lived signed URL for private storage assets (admin-only under RLS).
 */
export async function createSignedMediaUrl(
  asset: Pick<CmsMediaAsset, 'bucket' | 'storage_path'>,
  expiresInSeconds = 300,
): Promise<string> {
  const client = requireSupabase()
  const { data, error } = await client.storage
    .from(asset.bucket)
    .createSignedUrl(asset.storage_path, expiresInSeconds)

  if (error || !data?.signedUrl) {
    throw new Error(`Could not create signed URL: ${error?.message ?? 'unknown error'}`)
  }

  return data.signedUrl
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

  // Keep primary profile's active_resume_url consistent if the active resume was removed
  if (asset.folder === 'resumes' && asset.is_active_resume) {
    const { error: profileError } = await client
      .from('profiles')
      .update({ active_resume_url: '/resume.pdf', active_resume_media_id: null })
      .eq('slug', 'primary')
    if (profileError) {
      throw new Error(`Resume deleted, but profile sync failed: ${profileError.message}`)
    }
  }

  try {
    window.sessionStorage.removeItem('tharun-portfolio-public-cms-v1')
  } catch {
    // Ignore storage errors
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

  const { error: profileError } = await client
    .from('profiles')
    .update({
      active_resume_url: resume.public_url,
      active_resume_media_id: resume.id,
    })
    .eq('slug', 'primary')

  if (profileError) {
    throw new Error(`Resume activated, but profile sync failed: ${profileError.message}`)
  }

  try {
    window.sessionStorage.removeItem('tharun-portfolio-public-cms-v1')
  } catch {
    // Ignore storage errors
  }

  return resume
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
