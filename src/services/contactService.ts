import emailjs from '@emailjs/browser'

export interface ContactFormValues {
  name: string
  email: string
  subject: string
  message: string
  /** Honeypot field — must stay empty for real human submissions */
  website: string
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>

export const CONTACT_LIMITS = {
  nameMax: 100,
  emailMax: 120,
  subjectMax: 120,
  messageMin: 15,
  messageMax: 1500,
} as const

export interface ContactSubmissionResult {
  ok: boolean
  notConfigured?: boolean
  message: string
}

function getEmailJsConfig() {
  const serviceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '').trim()
  const templateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '').trim()
  const publicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '').trim()

  return {
    serviceId,
    templateId,
    publicKey,
    configured: Boolean(serviceId && templateId && publicKey),
  }
}

export function isEmailServiceConfigured(): boolean {
  return getEmailJsConfig().configured
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {}

  const name = values.name.trim()
  const email = values.email.trim()
  const subject = values.subject.trim()
  const message = values.message.trim()

  if (!name) {
    errors.name = 'Full name is required.'
  } else if (name.length < 2) {
    errors.name = 'Please enter at least 2 characters.'
  } else if (name.length > CONTACT_LIMITS.nameMax) {
    errors.name = `Name must be ${CONTACT_LIMITS.nameMax} characters or fewer.`
  }

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (email.length > CONTACT_LIMITS.emailMax) {
    errors.email = `Email must be ${CONTACT_LIMITS.emailMax} characters or fewer.`
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!subject) {
    errors.subject = 'Subject is required.'
  } else if (subject.length < 3) {
    errors.subject = 'Please enter a subject of at least 3 characters.'
  } else if (subject.length > CONTACT_LIMITS.subjectMax) {
    errors.subject = `Subject must be ${CONTACT_LIMITS.subjectMax} characters or fewer.`
  }

  if (!message) {
    errors.message = 'Message is required.'
  } else if (message.length < CONTACT_LIMITS.messageMin) {
    errors.message = `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`
  } else if (message.length > CONTACT_LIMITS.messageMax) {
    errors.message = `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`
  }

  return errors
}

/**
 * Sends a contact inquiry through EmailJS using Vite public environment variables.
 * Never fakes a successful delivery when credentials are missing or when EmailJS fails.
 */
export async function sendContactEmail(
  values: ContactFormValues,
): Promise<ContactSubmissionResult> {
  // Basic honeypot spam trap
  if (values.website.trim().length > 0) {
    return {
      ok: false,
      message: 'Submission rejected by spam protection.',
    }
  }

  const config = getEmailJsConfig()
  if (!config.configured) {
    return {
      ok: false,
      notConfigured: true,
      message:
        'Email delivery is not configured yet. Add your EmailJS environment variables in .env (see .env.example and README.md) to enable live message delivery.',
    }
  }

  try {
    const response = await emailjs.send(
      config.serviceId,
      config.templateId,
      {
        from_name: values.name.trim(),
        from_email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        reply_to: values.email.trim(),
      },
      {
        publicKey: config.publicKey,
      },
    )

    if (response.status >= 200 && response.status < 300) {
      return {
        ok: true,
        message: 'Thank you! Your message has been delivered successfully.',
      }
    }

    return {
      ok: false,
      message: `Email delivery service returned an unexpected response (${response.status}).`,
    }
  } catch (err: unknown) {
    const detail =
      err && typeof err === 'object' && 'text' in err && typeof err.text === 'string'
        ? err.text
        : err instanceof Error
          ? err.message
          : 'Please try again later.'
    return {
      ok: false,
      message: `Could not send message: ${detail}`,
    }
  }
}
