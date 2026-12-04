export type ContactResult =
  | { ok: true; data: { name: string; email: string; message: string } }
  | { ok: false; spam: true }
  | { ok: false; error: string }

const field = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim()

export function validateContact(fd: FormData): ContactResult {
  // Honeypot: hidden from humans, bots fill it in.
  if (field(fd, "company")) return { ok: false, spam: true }

  const name = field(fd, "name").replace(/[\r\n]+/g, " ")
  const email = field(fd, "email")
  const message = field(fd, "message")

  if (!name || name.length > 100)
    return { ok: false, error: "Name must be 1–100 characters." }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { ok: false, error: "Please enter a valid email address." }
  if (!message || message.length > 5000)
    return { ok: false, error: "Message must be 1–5000 characters." }

  return { ok: true, data: { name, email, message } }
}
