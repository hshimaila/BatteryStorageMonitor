'use client';

interface Props {
  label: string;
  value: string;
  unit?: string;
  status: 'ok' | 'warn' | 'danger';
  description?: string;
}

const statusConfig = {
  ok: {
    bar: 'bg-emerald-400',
    value: 'text-stone-800',
    badge: null,
  },
  warn: {
    bar: 'bg-amber-400',
    value: 'text-amber-600',
    badge: { text: 'Warning', classes: 'text-amber-700 bg-amber-50 border-amber-200' },
  },
  danger: {
    bar: 'bg-red-400',
    value: 'text-red-600',
    badge: { text: 'Alert', classes: 'text-red-700 bg-red-50 border-red-200' },
  },
};

export default function MetricCard({ label, value, unit, status, description }: Props) {
  const cfg = statusConfig[status];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-card p-5 flex flex-col gap-4 hover:shadow-card-hover transition-shadow duration-200">
      {/* Top row — label + status badge */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-stone-400 uppercase tracking-widest">
          {label}
        </span>
        {cfg.badge && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.badge.classes}`}>
            {cfg.badge.text}
          </span>
        )}
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-1.5">
        <span className={`text-4xl font-semibold tabular-nums tracking-tight font-mono ${cfg.value}`}>
          {value}
        </span>
        {unit && (
          <span className="text-base font-normal text-stone-400">{unit}</span>
        )}
      </div>

      {/* Bottom — coloured status bar + description */}
      <div className="flex flex-col gap-1.5">
        <div className="w-full h-1 bg-stone-100 rounded-full overflow-hidden">
          <div className={`h-full w-full ${cfg.bar} rounded-full`} />
        </div>
        {description && (
          <span className="text-xs text-stone-400">{description}</span>
        )}
      </div>
    </div>
  );
}