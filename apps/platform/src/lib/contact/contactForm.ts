/*
 *   The homepage contact form's fields and rules. Used by the form (to show
 *   errors before sending) and by POST /api/contact (which never trusts the
 *   browser), so both always agree.
 **/

export const CONTACT_TOPICS = [
  "General question",
  "Pricing & plans",
  "Developers & API",
  "Something else",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
  minMessage: 10,
};

export type ContactFormData = {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
};

export type ContactField = keyof ContactFormData;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactValidation =
  | { ok: true; data: ContactFormData }
  | { ok: false; errors: ContactFieldErrors };

// Simple on purpose: one @, something before it, a dot after it, no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContactForm(input: unknown): ContactValidation {
  const raw = (input && typeof input === "object" ? input : {}) as Record<
    string,
    unknown
  >;

  const name = asText(raw.name);
  const email = asText(raw.email);
  const topic = asText(raw.topic);
  const message = asText(raw.message);

  const errors: ContactFieldErrors = {};

  if (!name) {
    errors.name = "Please enter your name.";
  } else if (name.length > CONTACT_LIMITS.name) {
    errors.name = `Please keep your name under ${CONTACT_LIMITS.name} characters.`;
  } else if (/[\r\n]/.test(name)) {
    // The name goes into the email's subject line, which can't have line breaks.
    errors.name = "Your name can't contain line breaks.";
  }

  if (!email) {
    errors.email = "Please enter your email so we can reply.";
  } else if (
    email.length > CONTACT_LIMITS.email ||
    !EMAIL_PATTERN.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  if (!CONTACT_TOPICS.includes(topic as ContactTopic)) {
    errors.topic = "Please choose a topic.";
  }

  if (message.length < CONTACT_LIMITS.minMessage) {
    errors.message = `Please write at least ${CONTACT_LIMITS.minMessage} characters.`;
  } else if (message.length > CONTACT_LIMITS.message) {
    errors.message = `Please keep your message under ${CONTACT_LIMITS.message} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: { name, email, topic: topic as ContactTopic, message },
  };
}
