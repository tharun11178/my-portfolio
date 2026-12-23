import { Loader2, Save } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import {
  AdminField,
  adminInputClass,
  AdminPageHeader,
  AdminToast,
  FileUploadButton,
  splitLines,
  StatusBadge,
} from '../../components/admin/AdminUi'
import { requireSupabase } from '../../lib/supabase'
import { uploadMediaAsset } from '../../services/storageService'
import type { CmsProfile, CmsSocialLink } from '../../types/cms'
import { createRow, deleteRow, listRows, updateRow } from '../../services/cmsService'

export type ProfileEditorMode = 'profile' | 'about' | 'contact'

export function ProfileAdminPage({ mode }: { mode: ProfileEditorMode }) {
  const [record, setRecord] = useState<CmsProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [socialLinks, setSocialLinks] = useState<CmsSocialLink[]>([])
  const [newSocial, setNewSocial] = useState({ platform: '', label: '', url: '' })
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const client = requireSupabase()
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .eq('slug', 'primary')
          .maybeSingle()
        if (error) throw error
        setRecord(data as CmsProfile | null)

        if (mode === 'contact') {
          const links = await listRows<CmsSocialLink>('social_links', { orderBy: 'display_order' })
          setSocialLinks(links)
        }
      } catch (err: unknown) {
        setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load profile.' })
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [mode])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!record) return
    setSaving(true)
    try {
      const updated = await updateRow<CmsProfile>('profiles', record.id, {
        display_name: record.display_name,
        greeting: record.greeting,
        headline: record.headline,
        hero_heading: record.hero_heading,
        hero_intro: record.hero_intro,
        bio: record.bio,
        about_lead: record.about_lead,
        about_paragraphs: record.about_paragraphs,
        career_interests: record.career_interests,
        technical_interests: record.technical_interests,
        location: record.location,
        email: record.email,
        avatar_url: record.avatar_url,
        avatar_media_id: record.avatar_media_id,
        github_username: record.github_username,
        github_url: record.github_url,
        linkedin_url: record.linkedin_url,
        status: record.status,
      })
      setRecord(updated)
      setToast({ type: 'success', message: 'Saved successfully.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  const handlePhotoUpload = async (file: File) => {
    if (!record) return
    setUploading(true)
    try {
      const asset = await uploadMediaAsset(file, {
        folder: 'profile',
        label: `${record.display_name} profile photo`,
        kind: 'image',
      })
      setRecord({ ...record, avatar_url: asset.public_url, avatar_media_id: asset.id })
      setToast({ type: 'success', message: 'Photo uploaded. Click Save Changes to persist.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  const handleAddSocial = async () => {
    if (!newSocial.platform.trim() || !newSocial.label.trim()) return
    try {
      const created = await createRow<CmsSocialLink>('social_links', {
        platform: newSocial.platform.trim().toLowerCase(),
        label: newSocial.label.trim(),
        url: newSocial.url.trim(),
        icon: newSocial.platform.trim().toLowerCase(),
        display_order: socialLinks.length + 1,
        status: newSocial.url.trim() ? 'published' : 'draft',
      })
      setSocialLinks((prev) => [...prev, created])
      setNewSocial({ platform: '', label: '', url: '' })
      setToast({ type: 'success', message: 'Social link added.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to add link.' })
    }
  }

  const handleDeleteSocial = async (id: string) => {
    try {
      await deleteRow('social_links', id)
      setSocialLinks((prev) => prev.filter((l) => l.id !== id))
      setToast({ type: 'success', message: 'Social link removed.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    }
  }

  const titles = {
    profile: {
      title: 'Profile Management',
      desc: 'Update display name, headline, hero introduction, profile photo, and social profiles.',
    },
    about: {
      title: 'About Me',
      desc: 'Edit biography, about lead, supporting paragraphs, and career/technical interests.',
    },
    contact: {
      title: 'Contact Information',
      desc: 'Manage public email, location, and configurable social links.',
    },
  }[mode]

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" />
        Loading profile record...
      </div>
    )
  }

  if (!record) {
    return (
      <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 text-sm text-amber-200">
        No primary profile row found. Run <code className="font-mono">supabase/migrations/002_seed_initial_data.sql</code> in Supabase SQL Editor.
      </div>
    )
  }

  return (
    <div>
      <AdminPageHeader
        title={titles.title}
        description={titles.desc}
        actions={<StatusBadge status={record.status} />}
      />

      <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-border-subtle bg-card p-6">
        {mode === 'profile' ? (
          <>
            <div className="flex flex-wrap items-center gap-5 border-b border-border-subtle pb-5">
              {record.avatar_url ? (
                <img
                  src={record.avatar_url}
                  alt="Profile preview"
                  className="h-20 w-20 rounded-2xl border border-border-strong object-cover object-top"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg text-xs text-muted">
                  No Photo
                </div>
              )}
              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">Profile Photograph</p>
                <div className="flex flex-wrap gap-2">
                  <FileUploadButton
                    accept="image/jpeg,image/png,image/webp"
                    label="Upload Photo"
                    uploading={uploading}
                    onFile={handlePhotoUpload}
                  />
                  {record.avatar_url ? (
                    <button
                      type="button"
                      onClick={() => setRecord({ ...record, avatar_url: '', avatar_media_id: null })}
                      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-border-subtle bg-bg px-3 text-xs text-muted hover:text-foreground"
                    >
                      Clear Photo
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Display Name" required>
                <input
                  className={adminInputClass}
                  value={record.display_name}
                  onChange={(e) => setRecord({ ...record, display_name: e.target.value })}
                />
              </AdminField>
              <AdminField label="Hero Greeting">
                <input
                  className={adminInputClass}
                  value={record.greeting}
                  onChange={(e) => setRecord({ ...record, greeting: e.target.value })}
                />
              </AdminField>
            </div>

            <AdminField label="Professional Headline" required>
              <input
                className={adminInputClass}
                value={record.headline}
                onChange={(e) => setRecord({ ...record, headline: e.target.value })}
              />
            </AdminField>

            <AdminField label="Hero Heading">
              <input
                className={adminInputClass}
                value={record.hero_heading}
                onChange={(e) => setRecord({ ...record, hero_heading: e.target.value })}
              />
            </AdminField>

            <AdminField label="Professional Introduction (Hero)">
              <textarea
                rows={3}
                className={adminInputClass}
                value={record.hero_intro}
                onChange={(e) => setRecord({ ...record, hero_intro: e.target.value })}
              />
            </AdminField>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Location">
                <input
                  className={adminInputClass}
                  value={record.location}
                  onChange={(e) => setRecord({ ...record, location: e.target.value })}
                />
              </AdminField>
              <AdminField label="Status">
                <select
                  className={adminInputClass}
                  value={record.status}
                  onChange={(e) => setRecord({ ...record, status: e.target.value as 'draft' | 'published' })}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </AdminField>
            </div>
          </>
        ) : null}

        {mode === 'about' ? (
          <>
            <AdminField label="Short Biography">
              <textarea
                rows={2}
                className={adminInputClass}
                value={record.bio}
                onChange={(e) => setRecord({ ...record, bio: e.target.value })}
              />
            </AdminField>
            <AdminField label="About Lead Paragraph">
              <textarea
                rows={3}
                className={adminInputClass}
                value={record.about_lead}
                onChange={(e) => setRecord({ ...record, about_lead: e.target.value })}
              />
            </AdminField>
            <AdminField label="Supporting Paragraphs" hint="One paragraph per line.">
              <textarea
                rows={5}
                className={adminInputClass}
                value={record.about_paragraphs.join('\n')}
                onChange={(e) =>
                  setRecord({ ...record, about_paragraphs: splitLines(e.target.value) })
                }
              />
            </AdminField>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Career Interests" hint="One item per line.">
                <textarea
                  rows={5}
                  className={adminInputClass}
                  value={record.career_interests.join('\n')}
                  onChange={(e) =>
                    setRecord({ ...record, career_interests: splitLines(e.target.value) })
                  }
                />
              </AdminField>
              <AdminField label="Technical Interests" hint="One item per line.">
                <textarea
                  rows={5}
                  className={adminInputClass}
                  value={record.technical_interests.join('\n')}
                  onChange={(e) =>
                    setRecord({ ...record, technical_interests: splitLines(e.target.value) })
                  }
                />
              </AdminField>
            </div>
          </>
        ) : null}

        {mode === 'contact' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Public Email Address">
                <input
                  type="email"
                  className={adminInputClass}
                  placeholder="you@example.com"
                  value={record.email}
                  onChange={(e) => setRecord({ ...record, email: e.target.value })}
                />
              </AdminField>
              <AdminField label="Location">
                <input
                  className={adminInputClass}
                  value={record.location}
                  onChange={(e) => setRecord({ ...record, location: e.target.value })}
                />
              </AdminField>
              <AdminField label="GitHub Username">
                <input
                  className={adminInputClass}
                  value={record.github_username}
                  onChange={(e) => setRecord({ ...record, github_username: e.target.value })}
                />
              </AdminField>
              <AdminField label="GitHub Profile URL">
                <input
                  type="url"
                  className={adminInputClass}
                  value={record.github_url}
                  onChange={(e) => setRecord({ ...record, github_url: e.target.value })}
                />
              </AdminField>
              <AdminField label="LinkedIn Profile URL">
                <input
                  type="url"
                  className={adminInputClass}
                  placeholder="https://linkedin.com/in/..."
                  value={record.linkedin_url}
                  onChange={(e) => setRecord({ ...record, linkedin_url: e.target.value })}
                />
              </AdminField>
            </div>
          </>
        ) : null}

        <div className="flex justify-end border-t border-border-subtle pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#0B0912] hover:bg-accent-secondary disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </form>

      {mode === 'contact' ? (
        <div className="mt-6 rounded-2xl border border-border-subtle bg-card p-6">
          <h2 className="font-display text-lg font-bold text-foreground">Additional Social Links</h2>
          <div className="mt-4 space-y-2">
            {socialLinks.map((link) => (
              <div
                key={link.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg px-4 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-foreground">{link.label}</span>
                  <span className="ml-2 font-mono text-xs text-muted">{link.url || 'URL pending'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={link.status} />
                  <button
                    type="button"
                    onClick={() => handleDeleteSocial(link.id)}
                    className="cursor-pointer rounded-lg border border-rose-500/30 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/15"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <input
              placeholder="Platform (e.g. x)"
              className={adminInputClass}
              value={newSocial.platform}
              onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
            />
            <input
              placeholder="Label"
              className={adminInputClass}
              value={newSocial.label}
              onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
            />
            <input
              placeholder="https://..."
              className={adminInputClass}
              value={newSocial.url}
              onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
            />
            <button
              type="button"
              onClick={handleAddSocial}
              className="h-10 cursor-pointer rounded-xl border border-border-strong bg-accent-soft px-4 text-xs font-semibold text-accent-secondary hover:bg-accent/20"
            >
              Add Link
            </button>
          </div>
        </div>
      ) : null}

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
