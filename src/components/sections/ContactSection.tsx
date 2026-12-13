import {
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Radio,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { ContactTerminalPing } from "@/components/sections/ContactTerminalPing";
import { CONTACT_CONFIG, hasConfirmedContact } from "@/data/contact";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Sector 10: Contact — Establish Connection.
 * Communication-terminal interface rendering verified mailto/tel/social/enquiry
 * channels only when confirmed, or an intentional pending state otherwise.
 */
export function ContactSection() {
  const hasVerifiedContact = hasConfirmedContact(CONTACT_CONFIG);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/20 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Sector 10 {"//"} Establish Connection</span>
              </div>
              <h2
                id="contact-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Establish{" "}
                <span className="text-gradient-nebula">Connection</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {CONTACT_CONFIG.subheading}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/80 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] lg:self-auto">
              <Radio
                className="h-3.5 w-3.5 text-[var(--accent-orange)] motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <span>
                {hasVerifiedContact ? "Comms Online" : "Comms Pending"}
              </span>
            </div>
          </div>
        </Reveal>

        <SectionReveal>
          {hasVerifiedContact ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {CONTACT_CONFIG.officialEmail && (
                <a
                  href={`mailto:${CONTACT_CONFIG.officialEmail}`}
                  className="focus-ring-nebula nebula-surface group rounded-2xl p-6 transition-colors hover:border-[var(--accent-blue)]/60"
                >
                  <Mail
                    className="h-5 w-5 text-[var(--accent-blue)]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
                    Official Email
                  </h3>
                  <p className="mt-1 break-all font-mono text-xs text-[var(--accent-blue)] group-hover:underline">
                    {CONTACT_CONFIG.officialEmail}
                  </p>
                </a>
              )}

              {CONTACT_CONFIG.officialPhone && (
                <a
                  href={`tel:${CONTACT_CONFIG.officialPhone}`}
                  className="focus-ring-nebula nebula-surface group rounded-2xl p-6 transition-colors hover:border-[var(--accent-violet)]/60"
                >
                  <Phone
                    className="h-5 w-5 text-[var(--accent-violet)]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
                    Telephone
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                    {CONTACT_CONFIG.officialPhone}
                  </p>
                </a>
              )}

              {CONTACT_CONFIG.address && (
                <div className="nebula-surface rounded-2xl p-6">
                  <MapPin
                    className="h-5 w-5 text-[var(--accent-orange)]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
                    Campus Location
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {CONTACT_CONFIG.address}
                  </p>
                  {CONTACT_CONFIG.deskHours && (
                    <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">
                      {CONTACT_CONFIG.deskHours}
                    </p>
                  )}
                </div>
              )}

              {CONTACT_CONFIG.enquiryChannels.length > 0 && (
                <div className="nebula-surface rounded-2xl p-6 md:col-span-2 lg:col-span-3">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    Enquiry Channels
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {CONTACT_CONFIG.enquiryChannels.map((channel) => (
                      <div
                        key={channel.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[#05070E]/65 p-4"
                      >
                        <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                          {channel.title}
                        </p>
                        {channel.description && (
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {channel.description}
                          </p>
                        )}
                        {channel.email && (
                          <p className="mt-2.5 break-all font-mono text-xs text-[var(--accent-blue)]">
                            <a href={`mailto:${channel.email}`} className="hover:underline">
                              {channel.email}
                            </a>
                          </p>
                        )}
                        {channel.phone && (
                          <p className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                            <a href={`tel:${channel.phone}`} className="hover:underline">
                              {channel.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {CONTACT_CONFIG.socialLinks.length > 0 && (
                <div className="nebula-surface rounded-2xl p-6 md:col-span-2 lg:col-span-3">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    Verified Channels
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {CONTACT_CONFIG.socialLinks.map((social) => (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 px-4 py-2 text-sm text-[var(--text-primary)] hover:border-[var(--accent-blue)]/60"
                      >
                        <span>{social.label}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Deep-Space Communication Terminal Pending State */
            <div className="nebula-surface overflow-hidden rounded-2xl">
              {/* Terminal Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[#060A15] px-5 py-3.5">
                <div className="flex items-center gap-2.5 font-mono text-xs text-[var(--text-secondary)]">
                  <Terminal
                    className="h-4 w-4 text-[var(--accent-blue)]"
                    aria-hidden="true"
                  />
                  <span>COMMS_TERMINAL // {SITE_INFO.institution}</span>
                  {/* Live Signal Waveform Indicator */}
                  <svg
                    viewBox="0 0 64 16"
                    className="hidden h-4 w-14 text-[var(--accent-blue)] opacity-75 sm:block motion-reduce:hidden"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 8 L10 8 L14 3 L19 13 L24 5 L29 11 L34 8 L46 8 L50 2 L55 14 L59 8 L64 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="18 14"
                      className="animate-filament-flow"
                    />
                  </svg>
                </div>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[var(--accent-orange)]">
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--accent-orange)] motion-safe:animate-pulse"
                    aria-hidden="true"
                  />
                  Channel Offline {"//"} Endpoints Pending
                </span>
              </div>

              <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {CONTACT_CONFIG.pendingTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {CONTACT_CONFIG.pendingMessage}
                  </p>
                  <p className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[#05070E]/55 px-4 py-3 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                    This communication channel is not yet connected. External
                    inquiry forms, email actions, and social URLs will appear
                    only after official {SITE_INFO.institution} confirmation.
                  </p>
                  <ContactTerminalPing />
                </div>

                {/* Diagnostic Channel Status Matrix */}
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[#05070E]/65 p-4 transition-colors hover:border-white/20">
                    <dt className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
                        Official Email
                      </span>
                      <span className="text-[var(--text-muted)]">OFFLINE</span>
                    </dt>
                    <dd className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                      Pending Confirmation
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[#05070E]/65 p-4 transition-colors hover:border-white/20">
                    <dt className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                        Telephone
                      </span>
                      <span className="text-[var(--text-muted)]">OFFLINE</span>
                    </dt>
                    <dd className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                      Pending Confirmation
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[#05070E]/65 p-4 transition-colors hover:border-white/20">
                    <dt className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[var(--accent-orange)]" aria-hidden="true" />
                        Organising Institution
                      </span>
                      <span className="text-[var(--accent-blue)]">VERIFIED</span>
                    </dt>
                    <dd className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                      {SITE_INFO.institution} (Desk Details Pending)
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[#05070E]/65 p-4 transition-colors hover:border-white/20">
                    <dt className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-2">
                        <Radio className="h-3.5 w-3.5 text-[var(--accent-magenta)]" aria-hidden="true" />
                        Social Channels
                      </span>
                      <span className="text-[var(--text-muted)]">OFFLINE</span>
                    </dt>
                    <dd className="mt-2 font-mono text-xs text-[var(--text-primary)]">
                      Pending Confirmation
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </SectionReveal>
      </div>
    </section>
  );
}
