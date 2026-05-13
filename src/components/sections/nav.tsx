"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { navigation } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

export function Nav(): React.ReactElement {
  const [scrolled, setScrolled] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = (): void => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "border-b border-[var(--border)] bg-[color-mix(in_oklch,var(--bg)_82%,transparent)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Primary"
        className="container-wide flex h-14 items-center justify-between"
      >
        <Link
          href="#hero"
          className="font-mono text-[23px] uppercase tracking-[0.18em] text-[var(--fg)] hover:text-[var(--accent)] transition-colors"
        >
          Pulkit Kohli
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
