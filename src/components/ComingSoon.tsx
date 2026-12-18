'use client';

import { useState, useEffect, useCallback } from 'react';
import { USER_CONFIG } from '@/lib/config';
import { SunIcon, MoonIcon, ArrowUpRightIcon, LinkIcon } from './Icons';

export default function ComingSoon() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const active = document.documentElement.getAttribute('data-theme');
    const resolved: 'dark' | 'light' =
      active === 'light' || active === 'dark'
        ? active
        : document.documentElement.classList.contains('dark')
          ? 'dark'
          : 'light';
    setTheme(resolved);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('theme', next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-transparent text-[var(--text-primary)]">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-96 opacity-85"
        style={{
          background:
            'radial-gradient(65% 100% at 50% 0%, var(--bg-glow) 0%, transparent 100%)',
        }}
      />

      <main className="relative mx-auto flex min-h-screen w-full max-w-xl flex-col justify-between px-5 py-8 sm:px-6 sm:py-12">
        {/* Top bar */}
        <header className="animate-rise flex items-center justify-between">
          <div className="gio-glass flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]" />
            <span className="font-medium text-[var(--text-primary)]">{USER_CONFIG.domain}</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="gio-glass inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>
        </header>

        {/* Centerpiece */}
        <section
          className="animate-rise my-auto py-16"
          style={{ animationDelay: '70ms' }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent-ink)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            Coming Soon
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {USER_CONFIG.name}
          </h1>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            A new personal hub for security research, edge infrastructure, and active builds is taking shape here.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            <a
              href="https://github.com/gioguarin"
              target="_blank"
              rel="noopener noreferrer"
              className="gio-glass gio-glass-hover group inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-all hover:-translate-y-0.5"
            >
              <LinkIcon name="github" className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
              <span>GitHub</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
            </a>

            <a
              href="https://x.com/GioGuarin"
              target="_blank"
              rel="noopener noreferrer"
              className="gio-glass gio-glass-hover group inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-all hover:-translate-y-0.5"
            >
              <LinkIcon name="x" className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
              <span>@GioGuarin</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
            </a>
          </div>
        </section>

        {/* Minimal Footer */}
        <footer
          className="animate-rise flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]"
          style={{ animationDelay: '140ms' }}
        >
          <span>{USER_CONFIG.username}</span>
          <span>Akamai / Linode</span>
        </footer>
      </main>
    </div>
  );
}
