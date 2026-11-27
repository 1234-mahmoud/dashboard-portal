import { useEffect, useRef, useState } from "react";

const MAX_POINTS = 20;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// Simulates a server pushing JSON messages (like a WebSocket / SSE feed)
function fakeServerMessage(prev) {
  const msg = {
    time: new Date().toLocaleTimeString([], { hour12: false }),
    cpu: clamp(Math.round((prev?.cpu ?? 45) + (Math.random() - 0.5) * 18), 5, 98),
    memory: clamp(Math.round((prev?.memory ?? 60) + (Math.random() - 0.5) * 8), 20, 95),
    requests: Math.round(200 + Math.random() * 300),
    errors: Math.round(Math.random() * 12),
  };
  return JSON.stringify(msg);
}

export function useMetricStream(paused) {
  const [points, setPoints] = useState([]);
  const [lastRaw, setLastRaw] = useState("");
  const last = useRef(null);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const raw = fakeServerMessage(last.current);
      const data = JSON.parse(raw);
      last.current = data;
      setLastRaw(raw);
      setPoints((old) => [...old, data].slice(-MAX_POINTS));
    }, 1000);
    return () => clearInterval(id);
  }, [paused]);

  return { points, lastRaw };
}
