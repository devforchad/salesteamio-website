// Optional scheduler link. Empty by default: the contact form is always the
// primary path, and a "Book a call" link only appears when VITE_BOOKING_URL is
// a valid https URL. Nothing here ever reports a call as booked. Pure on purpose,
// so tests can import it without Vite's import.meta.env.
export function parseBookingUrl(raw: string | undefined): string | null {
  const value = raw?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null
    return value
  } catch {
    return null
  }
}
