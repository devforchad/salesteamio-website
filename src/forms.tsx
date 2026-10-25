import { FormEvent, useRef, useState } from 'react'
import { contactEmail, DEFAULT_FORM_ENDPOINT, sendContact } from './contact'

export type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'mailto'

// What a form turns its fields into: the contact payload plus a mailto
// fallback that is used only when no endpoint is configured.
export type Draft = { company: string; message: string; subject: string; body: string }

// Shared submit contract for the creator forms: native validation first, a
// double-submit guard, a honeypot that "succeeds" without a request, and an
// error state that keeps the form. The guard stays on after success so the
// form can't be sent twice while the page navigates away.
export function useFormSubmit(build: (data: FormData) => Draft, onSuccess?: () => void) {
  const [status, setStatus] = useState<FormStatus>('idle')
  const submitting = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) { form.reportValidity(); return }
    if (submitting.current) return
    const data = new FormData(form)
    if (data.get('website')) { submitting.current = true; setStatus('success'); onSuccess?.(); return }
    const draft = build(data)
    const endpoint = import.meta.env.VITE_FORM_ENDPOINT?.trim() || DEFAULT_FORM_ENDPOINT
    if (!endpoint) {
      setStatus('mailto')
      window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`
      return
    }
    submitting.current = true
    setStatus('submitting')
    try {
      await sendContact({
        name: data.get('name'),
        email: data.get('email'),
        company: draft.company,
        message: draft.message,
        website: data.get('website'),
      }, endpoint)
      setStatus('success')
      onSuccess?.()
    } catch {
      submitting.current = false
      setStatus('error')
    }
  }

  return { status, submit }
}

export function FormMessage({ status, failure = 'Your request wasn’t sent.' }: { status: FormStatus; failure?: string }) {
  if (status === 'error') return <p className="form-status" role="alert">{failure} Please try again, or email me directly at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
  if (status === 'mailto') return <p className="form-status" role="status">Opening your email app with this message ready to send. If nothing opened, email me directly at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
  return null
}

export const Honeypot = () => <div className="form-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

// "@handle" with exactly one leading @, or '' when empty.
export const normalizeHandle = (raw: FormDataEntryValue | null) => {
  const bare = String(raw ?? '').trim().replace(/^@+/, '')
  return bare ? `@${bare}` : ''
}
