"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Inspection = { id: string; name: string; status: number | null; statusLabel: string; scheduledDate: string | null; comments: string | null; permitId: string | null; permitName: string | null; permitStartDate: string | null };
type Permit = { id: string; name: string; startDate: string | null; newSize: number | null; permitType: string | null; buildSite: string | null; statusLabel: string };
const fmtDate = (value: string | null) => value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value)) : "—";
const badgeClass = (status: string) => status.toLowerCase().replaceAll(" ", "-");

export default function PermitDashboard() {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshed, setRefreshed] = useState<Date | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const [inspectionResponse, permitResponse] = await Promise.all([fetch("/api/inspections"), fetch("/api/permits")]);
      const inspectionData = await inspectionResponse.json(); const permitData = await permitResponse.json();
      if (!inspectionResponse.ok) throw new Error(inspectionData.error ?? "Inspection request failed");
      if (!permitResponse.ok) throw new Error(permitData.error ?? "Permit request failed");
      setInspections(inspectionData.value); setPermits(permitData.value); setRefreshed(new Date());
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to load dashboard"); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    fetch("/api/inspections").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Inspection request failed");
      setInspections(data.value);
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load dashboard"));
    fetch("/api/permits").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Permit request failed");
      setPermits(data.value);
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load dashboard")).finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(() => status === "All" ? inspections : inspections.filter((item) => item.statusLabel === status), [inspections, status]);
  const counts = useMemo(() => ({ total: inspections.length, pending: inspections.filter((item) => item.statusLabel === "Pending").length, failed: inspections.filter((item) => item.statusLabel === "Failed").length, scheduled: inspections.filter((item) => item.scheduledDate).length }), [inspections]);

  return <main className="dashboard-shell">
    <div className="breadcrumb"><Link href="/">← Overview</Link><span>/</span><span>Permit dashboard</span></div>
    <header className="topbar"><div><p className="eyebrow">PL-400 · DEVELOPER DEMO</p><h1>Permit Operations</h1><p className="subtle">A live Next.js view over Dataverse in <strong>PL400 Development</strong>.</p></div><button className="refresh" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing…" : "Refresh data"}</button></header>
    {error && <section className="alert"><strong>Dataverse request failed.</strong> {error}<button onClick={() => void load()}>Retry</button></section>}
    <section className="stat-grid"><Stat label="Total inspections" value={counts.total} tone="blue"/><Stat label="Pending" value={counts.pending} tone="amber"/><Stat label="Failed" value={counts.failed} tone="red"/><Stat label="With schedule" value={counts.scheduled} tone="green"/></section>
    <section className="content-grid"><div className="panel wide"><div className="panel-heading"><div><p className="eyebrow">LIVE ODATA QUERY</p><h2>Inspection queue</h2></div><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Pending</option><option>Failed</option><option>Completed</option><option>In Progress</option></select></div><div className="table-wrap"><table><thead><tr><th>Inspection</th><th>Status</th><th>Scheduled</th><th>Permit</th><th>Comments</th></tr></thead><tbody>{filtered.map((item) => <tr className={item.statusLabel === "Failed" ? "failed-row" : item.statusLabel === "Passed" ? "passed-row" : item.statusLabel === "Pending" ? "pending-row" : ""} key={item.id}><td><strong>{item.name}</strong><small>{item.id.slice(0, 8)}…</small></td><td><span className={`badge ${badgeClass(item.statusLabel)}`}>{item.statusLabel}</span></td><td>{fmtDate(item.scheduledDate)}</td><td>{item.permitId ? <Link className="table-link" href={`/permits/${item.permitId}`}>{item.permitName ?? "Open permit"}</Link> : "—"}</td><td className="comments">{item.comments || "No comments"}</td></tr>)}</tbody></table>{!loading && filtered.length === 0 && <div className="empty">No inspections match this filter.</div>}</div></div><div className="panel"><div className="panel-heading"><div><p className="eyebrow">DATAVERSE TABLE</p><h2>Permits</h2></div><span className="count">{permits.length}</span></div><div className="permit-list">{permits.map((permit) => <Link className="permit-card" href={`/permits/${permit.id}`} key={permit.id}><div className="permit-icon">⌂</div><div><strong>{permit.name}</strong><p>{permit.permitType ?? "Permit type unavailable"}</p><small>{permit.buildSite ?? "Build site unavailable"} · {permit.statusLabel} · Starts {fmtDate(permit.startDate)}</small></div><span className="arrow">→</span></Link>)}</div></div></section>
    <footer className="footer"><span>Server-side Dataverse Web API · OData $select · $expand · $orderby</span><span>{refreshed ? `Last refreshed ${refreshed.toLocaleTimeString()}` : "Not refreshed"}</span></footer>
  </main>;
}
function Stat({ label, value, tone }: { label: string; value: number; tone: string }) { return <div className="stat-card"><div className={`stat-dot ${tone}`}/><p>{label}</p><strong>{value}</strong><small>from live Dataverse data</small></div>; }
