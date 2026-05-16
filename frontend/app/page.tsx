'use client';
import { useTelemetry } from '@/hooks/useTelemetry';
import { getStatus }    from '@/lib/thresholds';
import StatusBar        from '@/components/StatusBar';
import MetricCard       from '@/components/MetricCard';
import TelemetryChart   from '@/components/TelemetryChart';
import AlertPanel       from '@/components/AlertPanel';
import HistoryFilter    from '@/components/HistoryFilter';  // ← add this

export default function Dashboard() {
  const { readings, latest, connected, alerts } = useTelemetry();

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <StatusBar connected={connected} latest={latest} />

      <main className="flex-1 px-8 py-8 max-w-screen-xl mx-auto w-full flex flex-col gap-6">

        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold text-stone-800 tracking-tight">
            Live telemetry
          </h1>
          <p className="text-sm text-stone-400">
            Real-time battery health monitoring — updates every 5 seconds
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Voltage"
            value={latest ? latest.voltage.toFixed(2) : '—'}
            unit="V"
            status={latest ? getStatus('voltage', latest.voltage) : 'ok'}
            description="Safe range 3.2 – 4.2 V"
          />
          <MetricCard
            label="Temperature"
            value={latest ? latest.temperature.toFixed(1) : '—'}
            unit="°C"
            status={latest ? getStatus('temperature', latest.temperature) : 'ok'}
            description="Max safe threshold 45°C"
          />
          <MetricCard
            label="State of charge"
            value={latest ? latest.stateOfCharge.toFixed(1) : '—'}
            unit="%"
            status={latest ? getStatus('stateOfCharge', latest.stateOfCharge) : 'ok'}
            description="Deep discharge below 15%"
          />
          <MetricCard
            label="Charge cycles"
            value={latest ? String(latest.chargeCycles) : '—'}
            status={latest ? getStatus('chargeCycles', latest.chargeCycles) : 'ok'}
            description="Degradation threshold 800"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <TelemetryChart
              readings={readings}
              dataKey="voltage"
              label="Voltage"
              colour="#f59e0b"
              unit="V"
              threshold={{ min: 3.2, max: 4.2 }}
            />
            <TelemetryChart
              readings={readings}
              dataKey="temperature"
              label="Temperature"
              colour="#f97316"
              unit="°C"
              threshold={{ max: 45 }}
            />
            <TelemetryChart
              readings={readings}
              dataKey="stateOfCharge"
              label="State of charge"
              colour="#10b981"
              unit="%"
              threshold={{ min: 15 }}
            />
          </div>

          <div className="lg:col-span-1 lg:sticky lg:top-20">
            <AlertPanel alerts={alerts} />
          </div>
        </div>

        {/* ← History section sits below everything */}
        <HistoryFilter />

      </main>
    </div>
  );
}