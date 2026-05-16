'use client';
import { Reading } from '@/hooks/useTelemetry';

interface Props {
  connected: boolean;
  latest: Reading | null;
}

export default function StatusBar({ connected, latest }: Props) {
  const lastSeen = latest
    ? new Date(latest.timestamp).toLocaleTimeString([], {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      })
    : '—';

  return (
    <header className="bg-white border-b border-stone-200 px-8 py-0 flex items-center justify-between h-14 sticky top-0 z-10">
      {/* Left — brand */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center shrink-0">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L2 5v7h4V9h2v3h4V5L7 1z" fill="white" fillOpacity="0.9"/>
          </svg>
        </div>
        <span className="text-sm font-semibold text-stone-800 tracking-tight">
          Battery Monitor
        </span>
        <span className="text-stone-300 text-sm">·</span>
        <span className="text-xs text-stone-400 font-mono">
          {latest?.batteryId ?? 'BAT-001'}
        </span>
      </div>

      {/* Right — status */}
      <div className="flex items-center gap-5">
        <div className="text-xs text-stone-400">
          Last reading{' '}
          <span className="text-stone-600 font-medium font-mono">{lastSeen}</span>
        </div>

        <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
          connected
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : 'text-red-600 bg-red-50 border-red-200'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-red-400'}`} />
          {connected ? 'Live' : 'Reconnecting'}
        </div>
      </div>
    </header>
  );
}