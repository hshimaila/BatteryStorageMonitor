// useTelemetry.ts
// Connects to the backend WebSocket and maintains a rolling
// buffer of the last 20 readings. All components consume this hook.

import { useState, useEffect, useRef } from 'react';

export interface Reading {
  batteryId:    string;
  voltage:      number;
  temperature:  number;
  chargeCycles: number;
  stateOfCharge:number;
  timestamp:    string;
  alerts:       string[];
}

const MAX_POINTS = 20; // how many data points to keep on the charts
const WS_URL     = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';

export function useTelemetry() {
  const [readings, setReadings]   = useState<Reading[]>([]);
  const [latest, setLatest]       = useState<Reading | null>(null);
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts]       = useState<{ message: string; time: string }[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    function connect() {
      const ws = new WebSocket(WS_URL);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
      };

      ws.onmessage = (event) => {
        const reading: Reading = JSON.parse(event.data);
        setLatest(reading);

        // Keep a rolling window of the last MAX_POINTS readings
        setReadings(prev => [...prev.slice(-MAX_POINTS + 1), reading]);

        // Append any new alerts with their timestamp
        if (reading.alerts.length > 0) {
          const newAlerts = reading.alerts.map(msg => ({
            message: msg,
            time: new Date(reading.timestamp).toLocaleTimeString(),
          }));
          // Keep last 20 alerts so the panel doesn't grow forever
          setAlerts(prev => [...newAlerts, ...prev].slice(0, 20));
        }
      };

      ws.onclose = () => {
        setConnected(false);
        // Auto-reconnect after 3 seconds
        setTimeout(connect, 3000);
      };

      ws.onerror = () => ws.close();
    }

    connect();
    return () => socketRef.current?.close();
  }, []);

  return { readings, latest, connected, alerts };
}