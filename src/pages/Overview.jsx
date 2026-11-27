import { useState } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { useMetricStream } from "../useMetricStream.js";

export default function Overview() {
  const [paused, setPaused] = useState(false);
  const { points, lastRaw } = useMetricStream(paused);
  const latest = points[points.length - 1];

  return (
    <>
      <div className="page-head">
        <h1>Live Overview</h1>
        <button onClick={() => setPaused((p) => !p)}>{paused ? "Resume stream" : "Pause stream"}</button>
      </div>

      <div className="stats">
        <div className="stat"><span>CPU</span><b>{latest ? latest.cpu + "%" : "--"}</b></div>
        <div className="stat"><span>Memory</span><b>{latest ? latest.memory + "%" : "--"}</b></div>
        <div className="stat"><span>Requests / s</span><b>{latest ? latest.requests : "--"}</b></div>
        <div className="stat"><span>Errors</span><b>{latest ? latest.errors : "--"}</b></div>
      </div>

      <div className="charts">
        <section className="card">
          <h3>CPU and Memory</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={points}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="cpu" stroke="#4f46e5" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="memory" stroke="#10b981" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="card">
          <h3>Requests and Errors</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={points}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="requests" fill="#4f46e5" isAnimationActive={false} />
              <Bar dataKey="errors" fill="#ef4444" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>

      <section className="card">
        <h3>Last incoming JSON message</h3>
        <pre>{lastRaw || "Waiting for data..."}</pre>
      </section>
    </>
  );
}
