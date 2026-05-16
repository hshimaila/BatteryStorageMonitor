'use client';
import { useState } from 'react';

interface HistoricalReading {
    batteryId: string;
    voltage: number;
    temperature: number;
    chargeCycles: number;
    stateOfCharge: number;
    timestamp: string;
    alerts: string[];
}

function valueColour(metric: string, value: number): string {
    if (metric === 'voltage' && (value < 3.2 || value > 4.2)) return 'text-red-500';
    if (metric === 'temperature' && value > 45) return 'text-red-500';
    if (metric === 'chargeCycles' && value > 800) return 'text-amber-500';
    if (metric === 'stateOfCharge' && value < 15) return 'text-red-500';
    return 'text-stone-700';
}

export default function HistoryFilter() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [from, setFrom] = useState(todayStart.toISOString().slice(0, 16)); // datetime-local format
    const [to, setTo] = useState(new Date().toISOString().slice(0, 16));
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<HistoricalReading[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleQuery() {
        setLoading(true);
        setError(null);
        setData(null);

        try {
            const fromISO = new Date(from).toISOString();
            const toISO = new Date(to).toISOString();

            const res = await fetch(
                `http://localhost:4000/history?batteryId=BAT-001&from=${fromISO}&to=${toISO}`
            );

            if (!res.ok) throw new Error(`Server returned ${res.status}`);

            const json = await res.json();
            setData(json.items);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch history');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-card p-5 flex flex-col gap-5">

            {/* Section header */}
            <div className="flex flex-col gap-1">
                <h2 className="text-sm font-semibold text-stone-800 tracking-tight">
                    Historical query
                </h2>
                <p className="text-xs text-stone-400">
                    Query past readings stored in DynamoDB by date range
                </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-stone-400 uppercase tracking-widest">
                        From
                    </label>
                    <input
                        type="datetime-local"
                        value={from}
                        onChange={e => setFrom(e.target.value)}
                        className="text-sm font-mono text-stone-700 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400 transition"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-stone-400 uppercase tracking-widest">
                        To
                    </label>
                    <input
                        type="datetime-local"
                        value={to}
                        onChange={e => setTo(e.target.value)}
                        className="text-sm font-mono text-stone-700 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400 transition"
                    />
                </div>

                <button
                    onClick={handleQuery}
                    disabled={loading}
                    className="px-5 py-2 rounded-xl text-sm font-medium bg-amber-500 text-white hover:bg-amber-600 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Querying…' : 'Query'}
                </button>
            </div>

            {/* Error state */}
            {error && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    {error}
                </div>
            )}

            {/* Empty state */}
            {data && data.length === 0 && (
                <div className="text-xs text-stone-400 bg-stone-50 border border-stone-100 rounded-xl px-4 py-6 text-center">
                    No readings found for this time range
                </div>
            )}

            {/* Results table */}
            {data && data.length > 0 && (
                <div className="flex flex-col gap-3">

                    {/* Summary pill */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full font-mono">
                            {data.length} readings
                        </span>
                        <span className="text-xs text-stone-400">
                            {new Date(data[0].timestamp).toLocaleString()} →{' '}
                            {new Date(data[data.length - 1].timestamp).toLocaleString()}
                        </span>
                    </div>

                    {/* Scrollable table */}
                    <div className="overflow-x-auto rounded-xl border border-stone-100">
                        <table className="w-full text-xs">
                            <thead>
                                <tr className="bg-stone-50 border-b border-stone-100">
                                    {['Time', 'Voltage', 'Temp', 'SoC', 'Cycles', 'Alerts'].map(h => (
                                        <th
                                            key={h}
                                            className="text-left px-4 py-2.5 text-stone-400 font-medium uppercase tracking-widest whitespace-nowrap"
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, i) => (
                                    <tr
                                        key={i}
                                        className={`border-b border-stone-50 hover:bg-stone-50 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-stone-25'
                                            }`}
                                    >
                                        <td className="px-4 py-2.5 font-mono text-stone-400 whitespace-nowrap">
                                            {new Date(row.timestamp).toLocaleTimeString()}
                                        </td>
                                        <td className={`px-4 py-2.5 font-mono font-medium whitespace-nowrap ${valueColour('voltage', row.voltage)}`}>
                                            {row.voltage.toFixed(2)} V
                                        </td>
                                        <td className={`px-4 py-2.5 font-mono font-medium whitespace-nowrap ${valueColour('temperature', row.temperature)}`}>
                                            {row.temperature.toFixed(1)} °C
                                        </td>
                                        <td className={`px-4 py-2.5 font-mono font-medium whitespace-nowrap ${valueColour('stateOfCharge', row.stateOfCharge)}`}>
                                            {row.stateOfCharge.toFixed(1)} %
                                        </td>
                                        <td className={`px-4 py-2.5 font-mono font-medium whitespace-nowrap ${valueColour('chargeCycles', row.chargeCycles)}`}>
                                            {row.chargeCycles}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            {row.alerts.length === 0 ? (
                                                <span className="text-emerald-500 font-medium">OK</span>
                                            ) : (
                                                <div className="flex flex-wrap gap-1">
                                                    {row.alerts.map((a, j) => (
                                                        <span
                                                            key={j}
                                                            className="px-1.5 py-0.5 rounded-md bg-red-50 text-red-600 border border-red-100 whitespace-nowrap"
                                                        >
                                                            {a.split(':')[0]}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}