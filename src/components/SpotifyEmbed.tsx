'use client';

import { useEffect, useRef } from 'react';

interface SpotifyEmbedProps {
  playlistId: string;
  title: string;
  theme: 'dark' | 'light';
}

export default function SpotifyEmbed({
  playlistId,
  title,
  theme,
}: SpotifyEmbedProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const iframe = document.createElement('iframe');
    iframe.title = `Spotify player: ${title}`;
    iframe.src = `https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator${
      theme === 'dark' ? '&theme=0' : ''
    }`;
    iframe.width = '100%';
    iframe.height = '152';
    iframe.style.border = '0';
    iframe.allow = 'encrypted-media; fullscreen; picture-in-picture';
    iframe.loading = 'lazy';
    iframe.className = 'block w-full';

    // Imperatively swap the iframe so browser extensions (e.g. Privacy Badger's
    // socialwidgets.js) that replace the iframe node in-place never cause React
    // to throw DOMException: Node.removeChild during reconciliation/unmount.
    host.replaceChildren(iframe);

    return () => {
      host.replaceChildren();
    };
  }, [playlistId, title, theme]);

  return (
    <div
      ref={hostRef}
      className="min-h-[152px] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-black/20"
    />
  );
}
