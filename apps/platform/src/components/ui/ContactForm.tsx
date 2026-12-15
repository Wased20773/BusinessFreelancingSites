"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  validateContactForm,
  type ContactField,
  type ContactFieldErrors,
} from "@/lib/contact/contactForm";

type Status = "idle" | "sending" | "sent" | "error";

const INPUT_CLASS =
  "w-full rounded-lg border border-form-input-border bg-form-background px-3 py-2 text-form-foreground outline-none focus-visible:border-input-focus-border focus-visible:ring-2 focus-visible:ring-input-focus-ring aria-[invalid=true]:border-red-400";

/*
 *   The homepage contact form. Checks the fields with the same rules as
 *   POST /api/contact (lib/contact/contactForm.ts), sends them there, and
 *   shows a thank-you once the email is on its way.
 **/
export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const validation = validateContactForm(values);

    if (!validation.ok) {
      setErrors(validation.errors);
      setFormError(null);
      focusFirstError(form, validation.errors);
      return;
    }

    setErrors({});
    setFormError(null);
    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // `website` is the hidden honeypot field (see the route).
        body: JSON.stringify({ ...validation.data, website: values.website }),
      });

      if (response.ok) {
        form.reset();
        setStatus("sent");
        return;
      }

      const body = await response.json().catch(() => ({}));

      if (body.fields) {
        setErrors(body.fields);
        focusFirstError(form, body.fields);
      }

      setFormError(
        body.error ?? "Your message couldn't be sent. Please try again later.",
      );
      setStatus("error");
    } catch {
      setFormError(
        "Your message couldn't be sent. Check your connection and try again.",
      );
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-2xl border border-cyan-300 bg-cyan-50 p-8 text-center"
      >
        <CheckCircle2 aria-hidden="true" className="size-10 text-cyan-600" />
        <p className="text-lg font-semibold text-gray-900">
          Thanks! Your message is on its way.
        </p>
        <p className="text-muted-foreground">
          We&apos;ll reply to the email you gave us.
        </p>
        <button
          type="button"
          className="mt-2 cursor-pointer font-semibold text-cyan-700 hover:underline"
          onClick={() => setStatus("idle")}
        >
          Send another message
        </button>
      </div>
    );
  }

  const isSending = status === "sending";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-form-border bg-form-background p-5 shadow-sm sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={CONTACT_LIMITS.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={INPUT_CLASS}
          />
        </Field>

        <Field id="contact-email" label="Email" error={errors.email}>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={CONTACT_LIMITS.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <Field id="contact-topic" label="Topic" error={errors.topic}>
        <select
          id="contact-topic"
          name="topic"
          defaultValue={CONTACT_TOPICS[0]}
          aria-invalid={Boolean(errors.topic)}
          aria-describedby={errors.topic ? "contact-topic-error" : undefined}
          className={INPUT_CLASS}
        >
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </Field>

      <Field id="contact-message" label="Message" error={errors.message}>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={CONTACT_LIMITS.message}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className={`${INPUT_CLASS} resize-y`}
        />
      </Field>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {formError && (
        <p role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSending}
        className="w-full cursor-pointer rounded-lg bg-form-button px-6 py-3 font-semibold text-form-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit sm:self-end"
      >
        {isSending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

// Moves focus to the first field with an error, so keyboard and screen
// reader users land on what needs fixing.
function focusFirstError(form: HTMLFormElement, errors: ContactFieldErrors) {
  const order: ContactField[] = ["name", "email", "topic", "message"];
  const first = order.find((field) => errors[field]);

  if (first) {
    (form.elements.namedItem(first) as HTMLElement | null)?.focus();
  }
}
