import Image from "next/image";
import { ExternalLink, Mail, Sparkles, Users } from "lucide-react";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { TeamConstellationVisual } from "@/components/sections/TeamConstellationVisual";
import { TEAM_CONFIG } from "@/data/team";

/**
 * Sector 08: Team — The Architects.
 * Represents the organising team as a full-stage interactive Human Constellation
 * with selectable role-cluster nodes and signal trace filaments when pending,
 * and confirmed member portraits when supplied.
 */
export function TeamSection() {
  const hasMembers = TEAM_CONFIG.members.length > 0;

  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/34 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-violet)]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Sector 08 {"//"} Human Constellation</span>
              </div>
              <h2
                id="team-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                The <span className="text-gradient-nebula">Architects</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {TEAM_CONFIG.subheading}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-subtle)] bg-[#080D1B]/85 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] lg:self-auto">
              <Users
                className="h-3.5 w-3.5 text-[var(--accent-violet)]"
                aria-hidden="true"
              />
              <span>
                {hasMembers
                  ? `${TEAM_CONFIG.members.length} Architects`
                  : "Roster Pending Confirmation"}
              </span>
            </div>
          </div>
        </Reveal>

        <SectionReveal>
          {hasMembers ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_CONFIG.members.map((member) => (
                <article
                  key={member.id}
                  className="nebula-surface flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-[var(--border-nebula)]/70"
                >
                  <div className="space-y-4">
                    <div className="relative mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-[var(--border-nebula)]/60 bg-[#05070E]">
                      {member.image ? (
                        <Image
                          src={member.image}
                          alt={`${member.name} — ${member.role}`}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : (
                        <Users
                          className="h-8 w-8 text-[var(--accent-blue)]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="text-center">
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {member.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs uppercase tracking-wider text-[var(--accent-blue)]">
                        {member.role}
                      </p>
                      {member.department && (
                        <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                          {member.department}
                        </p>
                      )}
                      {member.bio && (
                        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {member.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  {member.contactLinks && (
                    <div className="mt-4 flex items-center justify-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                      {member.contactLinks.email && (
                        <a
                          href={`mailto:${member.contactLinks.email}`}
                          aria-label={`Email ${member.name}`}
                          className="focus-ring-nebula inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white"
                        >
                          <Mail className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                      {member.contactLinks.linkedin && (
                        <a
                          href={member.contactLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} LinkedIn profile`}
                          className="focus-ring-nebula inline-flex h-11 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-3 font-mono text-[11px] text-[var(--text-secondary)] hover:text-white"
                        >
                          <span>IN</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {member.contactLinks.github && (
                        <a
                          href={member.contactLinks.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} GitHub profile`}
                          className="focus-ring-nebula inline-flex h-11 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-3 font-mono text-[11px] text-[var(--text-secondary)] hover:text-white"
                        >
                          <span>GH</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <TeamConstellationVisual />
          )}
        </SectionReveal>
      </div>
    </section>
  );
}
