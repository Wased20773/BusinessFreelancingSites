import { CONTACT_LIMITS, validateContactForm } from "@/lib/contact/contactForm";

const VALID = {
  name: "Maria Lopez",
  email: "maria@example.com",
  topic: "General question",
  message: "How do I connect my website?",
};

describe("validateContactForm", () => {
  it("accepts a complete message and trims the fields", () => {
    expect(
      validateContactForm({
        ...VALID,
        name: "  Maria Lopez ",
        message: " How do I connect my website? ",
      }),
    ).toEqual({ ok: true, data: VALID });
  });

  it("ignores extra fields like the honeypot", () => {
    const result = validateContactForm({ ...VALID, website: "spam" });

    expect(result).toEqual({ ok: true, data: VALID });
  });

  it("rejects input that isn't an object", () => {
    const result = validateContactForm(null);

    expect(result.ok).toBe(false);
  });

  it.each([
    ["name", { name: "" }],
    ["name", { name: "a".repeat(CONTACT_LIMITS.name + 1) }],
    ["name", { name: "Maria\nBcc: someone@example.com" }],
    ["email", { email: "" }],
    ["email", { email: "maria@example" }],
    ["email", { email: "maria @example.com" }],
    ["topic", { topic: "Not a real topic" }],
    ["message", { message: "too short" }],
    ["message", { message: "a".repeat(CONTACT_LIMITS.message + 1) }],
  ])("rejects an invalid %s", (field, overrides) => {
    const result = validateContactForm({ ...VALID, ...overrides });

    expect(result.ok).toBe(false);
    expect(result.ok === false && result.errors).toHaveProperty(field);
  });
});
