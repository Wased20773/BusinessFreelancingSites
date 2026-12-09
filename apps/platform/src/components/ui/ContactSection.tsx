import ContactForm from "@/components/ui/ContactForm";

// The homepage's contact section. Messages are emailed to you through Resend
// (see POST /api/contact).
export function ContactSection() {
  return (
    <section className="max-w-[800px] w-full mx-auto px-3" id="contact">
      <h2 className="w-fit mx-auto text-center">Get In Touch</h2>
      <p className="text-center text-muted-foreground mb-5">
        Have a question about Business Platform? Send us a message and
        we&apos;ll reply by email.
      </p>

      <ContactForm />
    </section>
  );
}
