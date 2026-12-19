import { ArrowUpRight, Check, Copy, FileText, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  PROFILE,
  buildMailtoHref,
  validateContactForm,
  type ContactErrors,
} from '../utils/portfolioData';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submittedHref, setSubmittedHref] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactForm({ name, email, message });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setSubmittedHref(null);
      return;
    }

    setErrors({});
    setSubmittedHref(buildMailtoHref({ name, email, message }));
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setSubmittedHref(null);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[#E2E4E8] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between space-y-10 lg:col-span-5">
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#52555C]">04. Education &amp; Contact</p>
              <h2
                id="contact-heading"
                className="font-display text-3xl font-semibold tracking-tight text-[#111214] text-balance sm:text-4xl"
              >
                Open to internships, freelance work, and collaborative builds.
              </h2>
              <p className="text-base leading-relaxed text-[#52555C]">
                First-year B.Tech student in Artificial Intelligence &amp; Robotics looking to learn
                on real projects across frontend development, research, and team collaboration.
              </p>
            </div>

            <div className="space-y-6 border-t border-[#E2E4E8] pt-6">
              <div>
                <p className="text-xs font-medium text-[#52555C]">Education</p>
                <p className="mt-1 font-display text-base font-semibold text-[#111214]">
                  {PROFILE.degree}
                </p>
                <p className="mt-0.5 text-sm text-[#52555C]">
                  {PROFILE.university} <span aria-hidden="true">·</span> {PROFILE.graduation}
                </p>
              </div>

              <div className="space-y-3 border-t border-[#E2E4E8] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#111214] transition-colors hover:text-[#2563EB]"
                  >
                    <Mail className="h-4 w-4 text-[#52555C]" aria-hidden="true" />
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E4E8] bg-white px-3 py-1.5 text-xs font-medium text-[#111214] transition-colors hover:bg-[#ECEEEB] whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy email
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm font-medium">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#111214] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#2563EB] hover:decoration-[#2563EB]"
                  >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#111214] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#2563EB] hover:decoration-[#2563EB]"
                  >
                    LinkedIn
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={PROFILE.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#52555C] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#111214]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous CV (PDF)
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E2E4E8] bg-white p-6 sm:p-8">
              {submittedHref ? (
                <div role="status" className="space-y-5 py-6">
                  <div className="space-y-2">
                    <p className="font-display text-2xl font-semibold text-[#111214]">
                      Message ready to send
                    </p>
                    <p className="text-sm leading-relaxed text-[#52555C]">
                      Thanks, {name.trim()}. Your note for Anshika is formatted and ready to open in
                      your email client.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={submittedHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      Open email draft
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="rounded-lg border border-[#E2E4E8] bg-[#F7F7F5] px-4 py-2.5 text-sm font-medium text-[#111214] transition-colors hover:bg-[#E2E4E8]"
                    >
                      Write another note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h3 className="font-display text-xl font-semibold text-[#111214]">
                    Send a message
                  </h3>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-sm font-medium text-[#111214]">
                        Your name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Priya Sharma"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className="w-full rounded-lg border border-[#D4D7DC] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#111214] transition-colors placeholder:text-[#8A8F98] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                      {errors.name && (
                        <p id="contact-name-error" className="text-xs font-medium text-red-700">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-sm font-medium text-[#111214]">
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className="w-full rounded-lg border border-[#D4D7DC] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#111214] transition-colors placeholder:text-[#8A8F98] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                      {errors.email && (
                        <p id="contact-email-error" className="text-xs font-medium text-red-700">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-sm font-medium text-[#111214]">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="Share details about an internship, hackathon team, or project idea..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="w-full resize-y rounded-lg border border-[#D4D7DC] bg-[#F7F7F5] px-3.5 py-2.5 text-sm text-[#111214] transition-colors placeholder:text-[#8A8F98] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    {errors.message && (
                      <p id="contact-message-error" className="text-xs font-medium text-red-700">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    Prepare message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
