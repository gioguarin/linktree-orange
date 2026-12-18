'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { SpotifyPlaylist } from '@/lib/config';
import { ArrowUpRightIcon } from './Icons';

interface SpotifyErrorBoundaryProps {
  playlists: SpotifyPlaylist[];
  activePlaylist?: SpotifyPlaylist;
  children: ReactNode;
}

interface SpotifyErrorBoundaryState {
  hasError: boolean;
}

export default class SpotifyErrorBoundary extends Component<
  SpotifyErrorBoundaryProps,
  SpotifyErrorBoundaryState
> {
  state: SpotifyErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SpotifyErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[SpotifyErrorBoundary] Falling back to direct Spotify links:', error, info);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { playlists, activePlaylist } = this.props;
    const primary = activePlaylist ?? playlists[0];

    return (
      <section
        className="gio-glass animate-rise mt-8 rounded-2xl border border-[var(--border-subtle)] p-4"
        style={{ animationDelay: '220ms' }}
        aria-label="Spotify playlists in rotation"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]" />
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              In Rotation · {playlists.length} Spotify Playlists
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="font-mono text-[11px] text-[var(--text-secondary)] underline decoration-[var(--border-subtle)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              Retry player
            </button>
            {primary && (
              <a
                href={primary.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-ink)] transition-opacity hover:opacity-80"
              >
                <span>Open in Spotify</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <p className="mb-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          The embedded Spotify player could not be rendered (often due to a privacy or ad-blocking
          extension). Open any playlist directly on Spotify below:
        </p>

        <div className="flex flex-wrap gap-1.5">
          {playlists.map((pl) => (
            <a
              key={pl.id}
              href={pl.url}
              target="_blank"
              rel="noopener noreferrer"
              title={pl.title}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
            >
              <span>{pl.shortTitle}</span>
              <ArrowUpRightIcon className="h-3 w-3 opacity-70" />
            </a>
          ))}
        </div>
      </section>
    );
  }
}
