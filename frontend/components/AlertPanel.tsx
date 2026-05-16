'use client';

interface Alert {
  message: string;
  time: string;
}

interface Props {
  alerts: Alert[];
}

function severityConfig(message: string) {
  if (message.startsWith('HIGH TEMP') || message.startsWith('LOW VOLTAGE')) {
    return {
      dot:    'bg-red-400',
      bg:     'bg-red-50 border-red-100',
      text:   'text-red-800',
      sub:    'text-red-400',
      label:  'Critical',
      badge:  'bg-red-100 text-red-600',
    };
  }
  return {
    dot:    'bg-amber-400',
    bg:     'bg-amber-50 border-amber-100',
    text:   'text-amber-800',
    sub:    'text-amber-400',
    label:  'Warning',
    badge:  'bg-amber-100 text-amber-600',
  };
}

export default function AlertPanel({ alerts }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-card p-5 flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-widest">
          Alerts
        </p>
        {alerts.length > 0 && (
          <span className="text-xs font-mono font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
            {alerts.length}
          </span>
        )}
      </div>

      {/* List */}
      <div className="flex flex-col gap-2 overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
              <span className="text-emerald-500 text-base">✓</span>
            </div>
            <p className="text-xs text-stone-400">All systems normal</p>
          </div>
        ) : (
          alerts.map((alert, i) => {
            const c = severityConfig(alert.message);
            return (
              <div
                key={i}
                className={`flex items-start gap-3 rounded-xl px-3 py-2.5 border ${c.bg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${c.dot} mt-1.5 shrink-0`} />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${c.text} truncate`}>
                      {alert.message}
                    </span>
                  </div>
                  <span className={`text-xs font-mono ${c.sub}`}>{alert.time}</span>
                </div>
                <span className={`text-xs font-medium px-1.5 py-0.5 rounded-md shrink-0 ${c.badge}`}>
                  {c.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}