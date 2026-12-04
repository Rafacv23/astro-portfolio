import type { APIRoute } from "astro"
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server"
import { Resend } from "resend"
import { validateContact } from "@lib/contact"

export const prerender = false

// Plain-text bodies so the no-JS form post shows a readable page too.
const reply = (status: number, text: string) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } })

export const POST: APIRoute = async ({ request }) => {
  const sentMessage = "Thanks! Your message was sent. I'll get back to you soon."

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return reply(400, "Invalid form submission.")
  }

  const result = validateContact(form)
  if (!result.ok) return "spam" in result ? reply(200, sentMessage) : reply(400, result.error)

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("Resend failed to send contact email: missing RESEND_API_KEY or CONTACT_TO_EMAIL")
    return reply(500, "Sorry, something went wrong. Please try again or email me directly.")
  }

  const resend = new Resend(RESEND_API_KEY)
  const { name, email, message } = result.data
  const { error } = await resend.emails
    .send({
      from: "Portfolio <contact@rafacanosa.dev>",
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `New message from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
    })
    .catch((error: unknown) => ({ error }))

  if (error) {
    console.error("Resend failed to send contact email:", error)
    return reply(500, "Sorry, something went wrong. Please try again or email me directly.")
  }
  return reply(200, sentMessage)
}
