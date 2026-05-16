// thresholds.ts
// Mirrors backend alert rules exactly.
// Used by the UI to colour metric cards before an alert fires.

export const THRESHOLDS = {
  voltage:      { min: 3.2,  max: 4.2  },
  temperature:  { min: 0,    max: 45   },
  chargeCycles: { max: 800              },
  stateOfCharge:{ min: 15              },
};

// Returns 'ok' | 'warn' | 'danger' for a given metric value
export function getStatus(
  metric: keyof typeof THRESHOLDS,
  value: number
): 'ok' | 'warn' | 'danger' {
  const t = THRESHOLDS[metric];

  if (metric === 'voltage') {
    if ('min' in t && value < t.min) return 'danger';
    if ('max' in t && value > t.max) return 'danger';
    if ('min' in t && value < t.min + 0.2) return 'warn';
    if ('max' in t && value > t.max - 0.2) return 'warn';
  }

  if (metric === 'temperature') {
    if ('max' in t && value > t.max) return 'danger';
    if ('max' in t && value > t.max - 5) return 'warn';
  }

  if (metric === 'chargeCycles') {
    if ('max' in t && value > t.max) return 'danger';
    if ('max' in t && value > t.max - 100) return 'warn';
  }

  if (metric === 'stateOfCharge') {
    if ('min' in t && value < t.min) return 'danger';
    if ('min' in t && value < t.min + 10) return 'warn';
  }

  return 'ok';
}