'use client';

import { useEffect, useState } from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
  duration?: number;
}

function ToastItem({
  toast,
  onRemove,
}: {
  toast: Toast;
  onRemove: (id: string) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), toast.duration || 2400);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  const dotColor =
    toast.type === 'success'
      ? 'bg-emerald-500'
      : toast.type === 'warning'
        ? 'bg-amber-500'
        : 'bg-[var(--accent)]';

  return (
    <div
      role="status"
      className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] shadow-lg backdrop-blur-md animate-rise"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span>{toast.message}</span>
    </div>
  );
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handleToast = (event: Event) => {
      const custom = event as CustomEvent<Toast>;
      setToasts((prev) => [...prev.slice(-2), custom.detail]);
    };

    window.addEventListener('show-toast', handleToast);
    return () => window.removeEventListener('show-toast', handleToast);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
}

export const showToast = (
  message: string,
  type: 'success' | 'info' | 'warning' = 'info',
  duration = 2400
) => {
  if (typeof window === 'undefined') return;
  const toast: Toast = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    message,
    type,
    duration,
  };
  window.dispatchEvent(new CustomEvent('show-toast', { detail: toast }));
};
