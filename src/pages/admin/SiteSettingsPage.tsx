import { Loader2, Save } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import {
  AdminField,
  adminInputClass,
  AdminPageHeader,
  AdminToast,
  StatusBadge,
} from '../../components/admin/AdminUi'
import { requireSupabase } from '../../lib/supabase'
import { updateRow } from '../../services/cmsService'
import type { CmsSiteSettings } from '../../types/cms'

export function SiteSettingsPage() {
  const [settings, setSettings] = useState<CmsSiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const client = requireSupabase()
        const { data, error } = await client
          .from('site_settings')
          .select('*')
          .eq('key', 'default')
          .maybeSingle()
        if (error) throw error
        setSettings(data as CmsSiteSettings | null)
      } catch (err: unknown) {
        setToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load settings.' })
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!settings) return
    setSaving(true)
    try {
      const updated = await updateRow<CmsSiteSettings>('site_settings', settings.id, {
        site_title: settings.site_title,
        site_description: settings.site_description,
        canonical_url: settings.canonical_url,
        og_image_url: settings.og_image_url,
        footer_text: settings.footer_text,
        contact_heading: settings.contact_heading,
        contact_intro: settings.contact_intro,
        status: settings.status,
      })
      setSettings(updated)
      setToast({ type: 'success', message: 'Website settings saved.' })
    } catch (err: unknown) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-accent-secondary" /> Loading settings...
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 text-sm text-amber-200">
        No site settings row found. Run <code className="font-mono">002_seed_initial_data.sql</code>.
      </div>
    )
  }

  return (
    <div>
      <AdminPageHeader
        title="Website Settings"
        description="Control global SEO metadata, Open Graph preview image, contact heading, and footer copy."
        actions={<StatusBadge status={settings.status} />}
      />

      <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-border-subtle bg-card p-6">
        <AdminField label="Website Title" required>
          <input required className={adminInputClass} value={settings.site_title} onChange={(e) => setSettings({ ...settings, site_title: e.target.value })} />
        </AdminField>
        <AdminField label="Meta Description">
          <textarea rows={2} className={adminInputClass} value={settings.site_description} onChange={(e) => setSettings({ ...settings, site_description: e.target.value })} />
        </AdminField>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminField label="Canonical URL" hint="Set after deploying to your real domain.">
            <input type="url" className={adminInputClass} value={settings.canonical_url} onChange={(e) => setSettings({ ...settings, canonical_url: e.target.value })} placeholder="https://..." />
          </AdminField>
          <AdminField label="Open Graph Image URL">
            <input className={adminInputClass} value={settings.og_image_url} onChange={(e) => setSettings({ ...settings, og_image_url: e.target.value })} />
          </AdminField>
        </div>
        <AdminField label="Contact Section Heading">
          <input className={adminInputClass} value={settings.contact_heading} onChange={(e) => setSettings({ ...settings, contact_heading: e.target.value })} />
        </AdminField>
        <AdminField label="Contact Section Introduction">
          <textarea rows={2} className={adminInputClass} value={settings.contact_intro} onChange={(e) => setSettings({ ...settings, contact_intro: e.target.value })} />
        </AdminField>
        <AdminField label="Footer Text">
          <input className={adminInputClass} value={settings.footer_text} onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })} />
        </AdminField>

        <div className="flex justify-end border-t border-border-subtle pt-4">
          <button type="submit" disabled={saving} className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#0B0912] hover:bg-accent-secondary disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Settings
          </button>
        </div>
      </form>

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
