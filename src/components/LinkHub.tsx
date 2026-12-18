'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  USER_CONFIG,
  FEATURED_LINKS,
  SOCIAL_LINKS,
  NETWORK_DOMAINS,
  SPOTIFY_PLAYLISTS,
  type LinkItem,
} from '@/lib/config';
import {
  LinkIcon,
  ArrowUpRightIcon,
  SunIcon,
  MoonIcon,
  ShareIcon,
  CheckIcon,
  MapPinIcon,
} from './Icons';
import { showToast } from './Toast';
import SpotifyEmbed from './SpotifyEmbed';
import SpotifyErrorBoundary from './SpotifyErrorBoundary';

const STORAGE_KEY = 'gioguarin:clicks:v2';
const DEDUPE_STORAGE_KEY = 'gioguarin:clicks:dedupe:v1';
const DEDUPE_WINDOW_MS = 30 * 60 * 1000;

function readLocalClicks(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function writeLocalClicks(counts: Record<string, number>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function shouldRecordOfflineClick(key: string): boolean {
  try {
    const raw = localStorage.getItem(DEDUPE_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const now = Date.now();
    const lastTs = typeof map[key] === 'number' ? map[key] : 0;
    if (now - lastTs < DEDUPE_WINDOW_MS) {
      return false;
    }
    const pruned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(map)) {
      if (typeof ts === 'number' && now - ts < DEDUPE_WINDOW_MS) {
        pruned[k] = ts;
      }
    }
    pruned[key] = now;
    localStorage.setItem(DEDUPE_STORAGE_KEY, JSON.stringify(pruned));
    return true;
  } catch {
    return false;
  }
}

export default function LinkHub() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [clickCounts, setClickCounts] = useState<Record<string, number>>({});
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activePlaylistId, setActivePlaylistId] = useState<string>(SPOTIFY_PLAYLISTS[0].id);

  const activePlaylist =
    SPOTIFY_PLAYLISTS.find((p) => p.id === activePlaylistId) || SPOTIFY_PLAYLISTS[0];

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

  const handleCopyShare = useCallback(async () => {
    const shareUrl = `https://${USER_CONFIG.domain}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast(`Copied ${USER_CONFIG.domain}`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(shareUrl, 'info');
    }
  }, []);

  const incrementOfflineClick = useCallback((key: string) => {
    if (!shouldRecordOfflineClick(key)) return;
    setClickCounts((prev) => {
      const next = { ...prev, [key]: (prev[key] || 0) + 1 };
      writeLocalClicks(next);
      return next;
    });
  }, []);

  const recordClick = useCallback((link: LinkItem) => {
    const apiUrl = USER_CONFIG.apiUrl.trim();
    if (!apiUrl) {
      incrementOfflineClick(link.key);
      return;
    }

    const endpoint = `${apiUrl.replace(/\/$/, '')}/api/metrics/click`;
    const payload = JSON.stringify({
      targetType: 'link',
      targetSlug: link.key,
      action: 'gioguar-in',
      href: link.url,
      pagePath: typeof window !== 'undefined' ? window.location.origin : 'https://gioguar.in',
    });

    // Keep text/plain CORS-simple request with keepalive so we read SQLite's deduplicated count
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: payload,
      keepalive: true,
    })
      .then((res) => {
        if (!res.ok) throw new Error('Metrics request failed');
        return res.json();
      })
      .then((data: { count?: number }) => {
        setApiConnected(true);
        if (data && typeof data.count === 'number') {
          setClickCounts((prev) => {
            const next = { ...prev, [link.key]: data.count as number };
            writeLocalClicks(next);
            return next;
          });
        }
      })
      .catch(() => {
        incrementOfflineClick(link.key);
      });
  }, [incrementOfflineClick]);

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

    const local = readLocalClicks();
    setClickCounts(local);

    const apiUrl = USER_CONFIG.apiUrl.trim();
    if (!apiUrl) return;

    const controller = new AbortController();
    fetch(`${apiUrl.replace(/\/$/, '')}/api/metrics/summary?type=link`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((res) => {
        if (!res.ok) throw new Error('API unavailable');
        return res.json();
      })
      .then((data: { counts?: Record<string, number> }) => {
        setApiConnected(true);
        const serverCounts: Record<string, number> = {};
        if (data?.counts && typeof data.counts === 'object') {
          for (const [key, val] of Object.entries(data.counts)) {
            if (key.startsWith('link:') && typeof val === 'number') {
              serverCounts[key.slice(5)] = val;
            }
          }
        }
        setClickCounts(serverCounts);
        writeLocalClicks(serverCounts);
      })
      .catch(() => {
        setApiConnected(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 't') {
        toggleTheme();
        return;
      }
      if (key === 'c') {
        handleCopyShare();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleTheme, handleCopyShare]);

  const totalClicks = Object.values(clickCounts).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const maxFeaturedClicks = Math.max(
    0,
    ...FEATURED_LINKS.map((link) => clickCounts[link.key] || 0),
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent text-[var(--text-primary)]">
      {/* Ambient top radial glow matching active Akamai theme (Blue dark / Orange light) */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-80 opacity-85"
        style={{
          background:
            'radial-gradient(65% 100% at 50% 0%, var(--bg-glow) 0%, transparent 100%)',
        }}
      />

      <main className="relative mx-auto flex min-h-screen max-w-xl flex-col px-5 py-8 sm:px-6 sm:py-12">
        {/* Top Utility Bar */}
        <header className="animate-rise flex items-center justify-between">
          <div className="gio-glass flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]" />
            <span className="font-medium text-[var(--text-primary)]">{USER_CONFIG.domain}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShare}
              aria-label="Copy link"
              className="gio-glass inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {copied ? (
                <CheckIcon className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <ShareIcon className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="gio-glass inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Editorial Profile Header */}
        <section
          className="animate-rise mt-10 flex flex-col gap-5 sm:mt-12"
          style={{ animationDelay: '60ms' }}
        >
          <div className="flex items-center gap-4">
            <div className="gio-glass relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] sm:h-[72px] sm:w-[72px]">
              {!avatarError ? (
                <Image
                  src={USER_CONFIG.avatar}
                  alt={USER_CONFIG.name}
                  width={72}
                  height={72}
                  priority
                  onError={() => setAvatarError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-lg font-semibold text-[var(--accent-ink)]">
                  GG
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
                  {USER_CONFIG.name}
                </h1>
                <span className="font-mono text-xs font-medium text-[var(--accent-ink)]">
                  {USER_CONFIG.username}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                <span>{USER_CONFIG.title}</span>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <MapPinIcon className="h-3.5 w-3.5" />
                  {USER_CONFIG.location}
                </span>
              </div>
            </div>
          </div>

          <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {USER_CONFIG.bio}
          </p>
        </section>

        {/* Featured Primary Hubs */}
        <section
          className="animate-rise mt-8"
          style={{ animationDelay: '120ms' }}
          aria-label="Primary hubs"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Primary Hubs
            </h2>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {FEATURED_LINKS.length} hubs
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FEATURED_LINKS.map((link) => {
              const count = clickCounts[link.key] || 0;
              const isPopular = count > 0 && count === maxFeaturedClicks && count >= 5;
              return (
                <a
                  key={link.key}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => recordClick(link)}
                  className="gio-glass gio-glass-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] p-4 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-soft)] text-[var(--accent-ink)] transition-colors group-hover:border-[var(--border-accent)] group-hover:bg-[var(--accent)] group-hover:text-white">
                      <LinkIcon name={link.icon} className="h-[18px] w-[18px]" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {link.badge && (
                        <span className="rounded-md border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--accent-ink)]">
                          {link.badge}
                        </span>
                      )}
                      <ArrowUpRightIcon className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {link.name}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-xs text-[var(--text-secondary)]">
                      {link.subtitle}
                    </div>
                    {count > 0 && (
                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
                        <span className="inline-flex items-center rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                          {count.toLocaleString()} {count === 1 ? 'click' : 'clicks'}
                        </span>
                        {isPopular && (
                          <span className="rounded-md border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-ink)]">
                            Popular
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Projects & Social Channels */}
        <section
          className="animate-rise mt-8"
          style={{ animationDelay: '180ms' }}
          aria-label="Projects and channels"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Projects &amp; Channels
            </h2>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {SOCIAL_LINKS.length} links
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {SOCIAL_LINKS.map((link) => {
              const count = clickCounts[link.key] || 0;
              return (
                <a
                  key={link.key}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => recordClick(link)}
                  className="gio-glass gio-glass-hover group flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--border-accent)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent-ink)]">
                      <LinkIcon name={link.icon} className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {link.name}
                        </span>
                        {link.badge && (
                          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--border-accent)] group-hover:text-[var(--accent-ink)]">
                            {link.badge}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {link.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    {count > 0 && (
                      <span className="whitespace-nowrap rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                        {count.toLocaleString()} {count === 1 ? 'click' : 'clicks'}
                      </span>
                    )}
                    <ArrowUpRightIcon className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Spotify Rotation Section */}
        <SpotifyErrorBoundary
          playlists={SPOTIFY_PLAYLISTS}
          activePlaylist={activePlaylist}
        >
          <section
            className="gio-glass animate-rise mt-8 rounded-2xl border border-[var(--border-subtle)] p-4"
            style={{ animationDelay: '220ms' }}
            aria-label="Spotify playlists in rotation"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]" />
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  In Rotation · {SPOTIFY_PLAYLISTS.length} Spotify Playlists
                </h2>
              </div>

              <a
                href={activePlaylist.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordClick({
                    key: `spotify-${activePlaylist.id.slice(0, 10)}`,
                    name: activePlaylist.title,
                    subtitle: 'Spotify playlist',
                    url: activePlaylist.url,
                    icon: 'radio',
                  })
                }
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-ink)] transition-opacity hover:opacity-80"
              >
                <span>Open in Spotify</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {SPOTIFY_PLAYLISTS.map((pl) => {
                const isActive = pl.id === activePlaylist.id;
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setActivePlaylistId(pl.id)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent)] font-semibold text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]'
                    }`}
                    title={pl.title}
                  >
                    {pl.shortTitle}
                  </button>
                );
              })}
            </div>

            {activePlaylist.description && (
              <div className="mb-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2">
                <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                  {activePlaylist.title}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  “{activePlaylist.description}”
                </p>
              </div>
            )}

            <SpotifyEmbed
              playlistId={activePlaylist.id}
              title={activePlaylist.title}
              theme={theme}
            />
          </section>
        </SpotifyErrorBoundary>

        {/* Domain Network Strip */}
        <section
          className="gio-glass animate-rise mt-8 rounded-2xl border border-[var(--border-subtle)] p-4"
          style={{ animationDelay: '240ms' }}
          aria-label="Domain network"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Domain Network
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Akamai / Linode
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {NETWORK_DOMAINS.map((item) => {
              const dot =
                item.status === 'live'
                  ? 'bg-emerald-500'
                  : 'bg-[var(--accent)] opacity-70';
              const inner = (
                <>
                  <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                  <span className="font-mono text-xs text-[var(--text-primary)]">
                    {item.domain}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {item.status === 'live' ? item.label : 'Soon'}
                  </span>
                </>
              );

              return item.url ? (
                <a
                  key={item.domain}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 transition-colors hover:border-[var(--border-accent)]"
                >
                  {inner}
                </a>
              ) : (
                <span
                  key={item.domain}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 opacity-75"
                >
                  {inner}
                </span>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer
          className="animate-rise mt-auto flex flex-col items-center justify-between gap-2 pt-8 font-mono text-[11px] text-[var(--text-muted)] sm:flex-row"
          style={{ animationDelay: '300ms' }}
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full ${apiConnected ? 'bg-emerald-500' : 'bg-[var(--accent)] opacity-80'}`}
              title={apiConnected ? 'Synced with gioguarin.com SQLite' : 'Local click tracking'}
            />
            <span className="tabular-nums">
              {totalClicks.toLocaleString()} {totalClicks === 1 ? 'click' : 'clicks'}
            </span>
            <span>·</span>
            <span>{apiConnected ? 'SQLite synced' : 'Local mode'}</span>
          </div>

          <div className="hidden sm:block">
            <span className="text-[var(--text-secondary)]">T</span> theme ·{' '}
            <span className="text-[var(--text-secondary)]">C</span> copy
          </div>
        </footer>
      </main>
    </div>
  );
}
