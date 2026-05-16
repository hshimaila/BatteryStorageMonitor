'use client';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, CartesianGrid
} from 'recharts';
import { Reading } from '@/hooks/useTelemetry';

interface Props {
  readings:   Reading[];
  dataKey:    keyof Reading;
  label:      string;
  colour:     string;
  unit:       string;
  threshold?: { min?: number; max?: number };
}

// Custom tooltip so it matches the light theme
interface TooltipProps {
  active?:  boolean;
  payload?: { value: number }[];
  label?:   string;
  unit:     string;
}

function CustomTooltip({ active, payload, label, unit }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2 shadow-card text-xs">
      <p className="text-stone-400 mb-1">{label}</p>
      <p className="font-mono font-medium text-stone-800">
        {payload[0].value}{unit}
      </p>
    </div>
  );
}

export default function TelemetryChart({ readings, dataKey, label, colour, unit, threshold }: Props) {
  const data = readings.map(r => ({
    time:  new Date(r.timestamp).toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }),
    value: r[dataKey] as number,
  }));

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-card p-5">
      <div className="flex items-center justify-between mb-5">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-widest">{label}</p>
        {data.length > 0 && (
          <span className="font-mono text-sm font-medium text-stone-700">
            {data[data.length - 1].value}{unit}
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={140}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#f5f5f4"
            vertical={false}
          />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 9, fill: '#a8a29e', fontFamily: 'DM Mono' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 9, fill: '#a8a29e', fontFamily: 'DM Mono' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={v => `${v}${unit}`}
          />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {threshold?.max && (
            <ReferenceLine
              y={threshold.max}
              stroke="#f97316"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              strokeWidth={1}
            />
          )}
          {threshold?.min && (
            <ReferenceLine
              y={threshold.min}
              stroke="#f97316"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              strokeWidth={1}
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={colour}
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3, fill: colour, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}