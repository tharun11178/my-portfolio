import { AlertTriangle, CheckCircle2, Info, Loader2, Send } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import {
  CONTACT_LIMITS,
  type ContactFormErrors,
  type ContactFormValues,
  isEmailServiceConfigured,
  sendContactEmail,
  validateContactForm,
} from '../services/contactService'
import { cn } from '../utils/cn'
import { Button } from './Button'

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
}

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | 'not-configured'
    message: string
  } | null>(null)

  const configured = isEmailServiceConfigured()

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    if (status?.type === 'error' || status?.type === 'not-configured') {
      setStatus(null)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateContactForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    setStatus(null)

    const result = await sendContactEmail(values)
    setSubmitting(false)

    if (result.ok) {
      setStatus({ type: 'success', message: result.message })
      setValues(INITIAL_VALUES)
      return
    }

    setStatus({
      type: result.notConfigured ? 'not-configured' : 'error',
      message: result.message,
    })
  }

  const inputBase =
    'w-full rounded-xl border bg-bg-elevated px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:outline-none focus:border-accent'

  return (
    <div className="space-y-4">
      {!configured ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            EmailJS credentials are not configured yet. Validation is active, and submissions will
            never fake success until <code className="font-mono">VITE_EMAILJS_*</code> variables are
            set in <code className="font-mono">.env</code>.
          </p>
        </div>
      ) : null}

      {status?.type === 'success' ? (
        <div
          role="status"
          className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center"
        >
          <CheckCircle2 className="h-10 w-10 text-emerald-500" aria-hidden="true" />
          <h4 className="font-display text-lg font-semibold text-foreground">Message Sent</h4>
          <p className="max-w-md text-sm text-muted">{status.message}</p>
          <Button variant="outline" size="sm" onClick={() => setStatus(null)}>
            Send another message
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Honeypot anti-spam field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(event) => handleChange('website', event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="contact-name" className="text-xs font-medium text-foreground">
                  Full Name <span className="text-accent">*</span>
                </label>
                <span className="font-mono text-[10px] text-muted">
                  {values.name.length}/{CONTACT_LIMITS.nameMax}
                </span>
              </div>
              <input
                id="contact-name"
                type="text"
                name="name"
                autoComplete="name"
                maxLength={CONTACT_LIMITS.nameMax}
                value={values.name}
                onChange={(event) => handleChange('name', event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                placeholder="Your full name"
                className={cn(
                  inputBase,
                  errors.name ? 'border-rose-500/70' : 'border-border-subtle',
                )}
              />
              {errors.name ? (
                <p id="contact-name-error" className="mt-1 text-xs text-rose-500">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="contact-email" className="text-xs font-medium text-foreground">
                  Email Address <span className="text-accent">*</span>
                </label>
                <span className="font-mono text-[10px] text-muted">
                  {values.email.length}/{CONTACT_LIMITS.emailMax}
                </span>
              </div>
              <input
                id="contact-email"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={CONTACT_LIMITS.emailMax}
                value={values.email}
                onChange={(event) => handleChange('email', event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                placeholder="you@example.com"
                className={cn(
                  inputBase,
                  errors.email ? 'border-rose-500/70' : 'border-border-subtle',
                )}
              />
              {errors.email ? (
                <p id="contact-email-error" className="mt-1 text-xs text-rose-500">
                  {errors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="contact-subject" className="text-xs font-medium text-foreground">
                Subject <span className="text-accent">*</span>
              </label>
              <span className="font-mono text-[10px] text-muted">
                {values.subject.length}/{CONTACT_LIMITS.subjectMax}
              </span>
            </div>
            <input
              id="contact-subject"
              type="text"
              name="subject"
              maxLength={CONTACT_LIMITS.subjectMax}
              value={values.subject}
              onChange={(event) => handleChange('subject', event.target.value)}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
              placeholder="Internship, collaboration, research, or inquiry"
              className={cn(
                inputBase,
                errors.subject ? 'border-rose-500/70' : 'border-border-subtle',
              )}
            />
            {errors.subject ? (
              <p id="contact-subject-error" className="mt-1 text-xs text-rose-500">
                {errors.subject}
              </p>
            ) : null}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="contact-message" className="text-xs font-medium text-foreground">
                Message <span className="text-accent">*</span>
              </label>
              <span className="font-mono text-[10px] text-muted">
                {values.message.length}/{CONTACT_LIMITS.messageMax}
              </span>
            </div>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              maxLength={CONTACT_LIMITS.messageMax}
              value={values.message}
              onChange={(event) => handleChange('message', event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
              placeholder="Share a bit about your project, opportunity, or question..."
              className={cn(
                inputBase,
                'resize-y',
                errors.message ? 'border-rose-500/70' : 'border-border-subtle',
              )}
            />
            {errors.message ? (
              <p id="contact-message-error" className="mt-1 text-xs text-rose-500">
                {errors.message}
              </p>
            ) : null}
          </div>

          {status?.type === 'error' || status?.type === 'not-configured' ? (
            <div
              role="alert"
              className={cn(
                'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs sm:text-sm',
                status.type === 'error'
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200',
              )}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{status.message}</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-muted">
              Protected by input validation and honeypot spam check.
            </p>
            <Button type="submit" variant="primary" size="md" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Message
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
