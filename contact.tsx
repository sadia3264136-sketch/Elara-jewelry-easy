import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Élara Fine Jewelry" },
      { name: "description", content: "Get in touch with Élara. Boutiques in Paris, London and Dubai. Bespoke enquiries welcome." },
      { property: "og:title", content: "Contact — Élara Fine Jewelry" },
      { property: "og:description", content: "Reach the atelier, book a viewing, or begin a bespoke commission." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <SiteLayout>
      <section className="pt-20 pb-16 text-center border-b hairline">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-[0.7rem] tracking-[0.5em] uppercase text-accent mb-6">Contact</div>
          <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance">
            We'd love to hear from you.
          </h1>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            Whether it's a bespoke commission or a small question about sizing,
            our team replies to every message within a working day.
          </p>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 grid md:grid-cols-2 gap-16">
          <div>
            <h2 className="font-display text-3xl mb-8">Send a note</h2>
            {sent ? (
              <div className="p-8 border border-accent/40 bg-accent/10 text-center animate-fade">
                <div className="font-display text-2xl">Thank you.</div>
                <p className="mt-2 text-muted-foreground text-sm">
                  Your message is on its way to the atelier. We'll be in touch shortly.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-6"
              >
                <div className="grid md:grid-cols-2 gap-6">
                  <Field label="Name" name="name" />
                  <Field label="Email" name="email" type="email" />
                </div>
                <Field label="Subject" name="subject" />
                <div>
                  <label className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">Message</label>
                  <textarea
                    required
                    rows={5}
                    className="mt-2 w-full bg-transparent border-b border-input focus:border-accent outline-none py-2 text-sm resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-primary text-primary-foreground px-10 py-4 text-xs tracking-[0.3em] uppercase hover:bg-accent hover:text-accent-foreground transition"
                >
                  Send
                </button>
              </form>
            )}
          </div>

          <div className="space-y-10">
            <h2 className="font-display text-3xl">The maison</h2>
            <div className="space-y-6">
              {[
                { icon: MapPin, t: "Paris flagship", s: "42 Rue Saint-Honoré · 75001 Paris" },
                { icon: MapPin, t: "London", s: "18 Mount Street · Mayfair" },
                { icon: MapPin, t: "Dubai", s: "The Dubai Mall · Fashion Avenue" },
                { icon: Phone, t: "Telephone", s: "+33 1 42 60 74 21" },
                { icon: Mail, t: "Email", s: "atelier@elara.paris" },
                { icon: Clock, t: "Hours", s: "Mon–Sat, 10:00 – 19:00" },
              ].map(({ icon: Icon, t, s }) => (
                <div key={t} className="flex gap-4">
                  <Icon className="w-4 h-4 mt-1 text-accent shrink-0" strokeWidth={1.2} />
                  <div>
                    <div className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">{t}</div>
                    <div className="mt-1 text-sm">{s}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({ label, name, type = "text" }: { label: string; name: string; type?: string }) {
  return (
    <div>
      <label htmlFor={name} className="text-[0.65rem] tracking-[0.35em] uppercase text-muted-foreground">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        required
        className="mt-2 w-full bg-transparent border-b border-input focus:border-accent outline-none py-2 text-sm"
      />
    </div>
  );
}
