"use client";

import { ArrowUpRight, Copy, CalendarDays, Mail, Send } from "lucide-react";
import { useState } from "react";

import { personal } from "@/lib/content";

interface LinkChipProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  external?: boolean;
}

function LinkChip({
  href,
  label,
  icon,
  external = true,
}: LinkChipProps): React.ReactElement {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/40 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/60 hover:bg-[var(--accent-muted)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <span className="text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
        {icon}
      </span>
      <span>{label}</span>
      {external ? (
        <ArrowUpRight
          size={12}
          className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden
        />
      ) : null}
    </a>
  );
}

export function ContactStrip(): React.ReactElement {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-y border-[var(--border)] bg-[var(--bg-elevated)]/30"
    >
      <h2 id="contact-heading" className="sr-only">
        Contact
      </h2>
      <div className="container-page flex flex-col items-start gap-5 py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--fg-subtle)]">
            Reach out
          </span>
          <div className="flex items-center gap-2">
            <a
              href={`mailto:${personal.email}`}
              className="inline-flex items-center gap-2 font-mono text-sm text-[var(--fg)] underline decoration-[var(--border)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Mail size={14} aria-hidden />
              {personal.email}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={
                copied ? "Email copied" : "Copy email to clipboard"
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)]/50 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Copy size={12} aria-hidden />
            </button>
            <a
              href={`mailto:${personal.email}?subject=${encodeURIComponent(
                "Hello Pulkit",
              )}`}
              aria-label="Send email to Pulkit"
              title="Send email"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)]/50 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Send size={12} aria-hidden />
            </a>
            {copied ? (
              <span
                role="status"
                aria-live="polite"
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]"
              >
                Copied
              </span>
            ) : null}
          </div>
        </div>

        <nav
          aria-label="Contact links"
          className="flex flex-wrap items-center gap-2"
        >
          <LinkChip
            href={personal.linkedin}
            label="LinkedIn"
            icon={
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.62 0 4.28 2.38 4.28 5.47v6.27zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" />
              </svg>
            }
          />
          <LinkChip
            href={personal.github}
            label="GitHub"
            icon={
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.55v-2.13c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.67 1.24 3.32.95.1-.74.4-1.24.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.89-.39.98 0 1.97.13 2.89.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.4-5.25 5.69.41.36.78 1.05.78 2.13v3.15c0 .31.21.66.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
              </svg>
            }
          />
          <LinkChip
            href={personal.resumeUrl}
            label="Resume (PDF)"
            icon={
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M9 13h6M9 17h6" />
              </svg>
            }
          />
          <LinkChip
            href={personal.calendarUrl}
            label="Book a call"
            icon={<CalendarDays size={14} aria-hidden />}
          />
        </nav>
      </div>
    </section>
  );
}
