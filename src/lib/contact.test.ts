import { test } from "node:test"
import assert from "node:assert/strict"
import { validateContact } from "./contact.ts"

const form = (fields: Record<string, string>) => {
  const fd = new FormData()
  for (const [k, v] of Object.entries(fields)) fd.set(k, v)
  return fd
}

const valid = { name: "Ada", email: "ada@example.com", message: "Hi there" }

test("accepts a valid message, trimmed", () => {
  assert.deepEqual(validateContact(form({ ...valid, name: "  Ada\r\nLovelace " })), {
    ok: true,
    data: { ...valid, name: "Ada Lovelace" },
  })
})

test("rejects bad input with a readable error", () => {
  for (const bad of [
    { ...valid, name: "" },
    { ...valid, name: "a".repeat(101) },
    { ...valid, email: "not-an-email" },
    { ...valid, message: "   " },
    { ...valid, message: "a".repeat(5001) },
    {},
  ]) {
    const result = validateContact(form(bad))
    assert.equal(result.ok, false, JSON.stringify(bad))
    assert.ok("error" in result && result.error.length > 0)
  }
})

test("filled honeypot is flagged as spam", () => {
  assert.deepEqual(validateContact(form({ ...valid, company: "Acme" })), {
    ok: false,
    spam: true,
  })
})
