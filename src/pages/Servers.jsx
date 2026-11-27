import { useMemo, useState } from "react";

const REGIONS = ["eu-west", "us-east", "ap-south", "me-central"];
const STATUSES = ["online", "degraded", "offline"];

// Static mock data so sorting results stay stable
const SERVERS = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  name: `srv-${String(i + 1).padStart(2, "0")}`,
  region: REGIONS[i % REGIONS.length],
  status: STATUSES[(i * 7) % 3 === 0 ? 1 : i % 5 === 0 ? 2 : 0],
  cpu: (i * 37) % 100,
  uptime: 20 + ((i * 53) % 980),
}));

const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "region", label: "Region" },
  { key: "status", label: "Status" },
  { key: "cpu", label: "CPU %" },
  { key: "uptime", label: "Uptime (h)" },
];

export default function Servers() {
  // Ordered list of sort rules: first one is primary, the rest break ties
  const [sorts, setSorts] = useState([{ key: "name", dir: "asc" }]);

  const toggleSort = (key, additive) => {
    setSorts((current) => {
      const existing = current.find((s) => s.key === key);
      const flipped = existing && { key, dir: existing.dir === "asc" ? "desc" : "asc" };

      if (!additive) return [flipped || { key, dir: "asc" }];
      if (existing) return current.map((s) => (s.key === key ? flipped : s));
      return [...current, { key, dir: "asc" }];
    });
  };

  const rows = useMemo(() => {
    return [...SERVERS].sort((a, b) => {
      for (const { key, dir } of sorts) {
        const x = a[key];
        const y = b[key];
        const result = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
        if (result !== 0) return dir === "asc" ? result : -result;
      }
      return 0;
    });
  }, [sorts]);

  const indicator = (key) => {
    const i = sorts.findIndex((s) => s.key === key);
    if (i === -1) return "";
    return (sorts[i].dir === "asc" ? " ▲" : " ▼") + (sorts.length > 1 ? ` ${i + 1}` : "");
  };

  return (
    <>
      <div className="page-head">
        <h1>Servers</h1>
        <small>Click a header to sort. Shift + click to add a secondary column.</small>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th key={c.key} onClick={(e) => toggleSort(c.key, e.shiftKey)}>
                  {c.label}{indicator(c.key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.region}</td>
                <td><span className={`badge ${r.status}`}>{r.status}</span></td>
                <td>{r.cpu}</td>
                <td>{r.uptime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
