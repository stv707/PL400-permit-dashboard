"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Inspection = { id: string; name: string; status: number | null; statusLabel: string; scheduledDate: string | null; comments: string | null; permitId: string | null; permitName: string | null; permitStartDate: string | null };
const fmtDate = (value: string | null) => value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value)) : "—";
const statusClass = (value: string) => value.toLowerCase().replaceAll(" ", "-");

export default function InspectorPage() {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("Pending");
  const [comments, setComments] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const response = await fetch("/api/inspections"); const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to load inspections");
      setInspections(data.value);
      if (!selectedId && data.value[0]) setSelectedId(data.value[0].id);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to load inspections"); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    fetch("/api/inspections").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to load inspections");
      setInspections(data.value);
      if (data.value[0]) {
        setSelectedId((current: string | null) => current ?? data.value[0].id);
        setComments((current: string) => current || data.value[0].comments || "");
        setScheduledDate((current: string) => current || (data.value[0].scheduledDate ? data.value[0].scheduledDate.slice(0, 10) : ""));
      }
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load inspections")).finally(() => setLoading(false));
  }, []);
  const visible = useMemo(() => filter === "All" ? inspections : inspections.filter((item) => item.statusLabel === filter), [filter, inspections]);
  const selected = inspections.find((item) => item.id === selectedId) ?? visible[0] ?? null;
  function selectInspection(item: Inspection) {
    setSelectedId(item.id); setComments(item.comments ?? ""); setScheduledDate(item.scheduledDate ? item.scheduledDate.slice(0, 10) : ""); setMessage(null);
  }

  async function updateInspection(changes: Record<string, unknown>, success: string) {
    if (!selected) return;
    setSaving(true); setError(null); setMessage(null);
    try {
      const response = await fetch(`/api/inspections/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(changes) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Unable to update inspection");
      setMessage(success); await load();
      setComments((changes.comments as string | null | undefined) ?? comments);
      setScheduledDate((changes.contoso_scheduleddate as string | undefined) ?? scheduledDate);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to update inspection"); }
    finally { setSaving(false); }
  }

  return <main className="dashboard-shell inspector-page">
    <div className="breadcrumb"><Link href="/">← Overview</Link><span>/</span><Link href="/permits">Permit dashboard</Link><span>/</span><span>Inspector workspace</span></div>
    <header className="topbar"><div><p className="eyebrow">INSPECTOR WORKSPACE · LIVE DATAVERSE</p><h1>My inspections</h1><p className="subtle">Review scheduled work, record an inspection result, and keep permit comments current.</p></div><button className="refresh" onClick={() => void load()} disabled={loading || saving}>{loading ? "Refreshing…" : "Refresh queue"}</button></header>
    {error && <section className="alert"><strong>Inspection update failed.</strong> {error}</section>}
    {message && <section className="success-message">{message}</section>}
    <section className="inspector-layout"><div className="panel inspector-queue"><div className="panel-heading"><div><p className="eyebrow">MY PENDING INSPECTIONS</p><h2>Inspection queue</h2></div><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Pending</option><option>Failed</option><option>Passed</option><option>All</option></select></div><div className="queue-list">{loading && <div className="empty">Loading inspections…</div>}{!loading && visible.length === 0 && <div className="empty">No inspections match this view.</div>}{visible.map((item) => <button className={`queue-row ${item.id === selected?.id ? "selected" : ""} ${item.statusLabel === "Failed" ? "failed-row" : item.statusLabel === "Passed" ? "passed-row" : item.statusLabel === "Pending" ? "pending-row" : ""}`} key={item.id} onClick={() => selectInspection(item)}><span><strong>{item.name}</strong><small>{item.permitName ?? "Permit unavailable"} · {fmtDate(item.scheduledDate)}</small></span><span className={`badge ${statusClass(item.statusLabel)}`}>{item.statusLabel}</span></button>)}</div></div><div className="panel inspector-detail">{selected ? <><div className="panel-heading"><div><p className="eyebrow">INSPECTION DETAIL</p><h2>{selected.name}</h2></div><span className={`badge ${statusClass(selected.statusLabel)}`}>{selected.statusLabel}</span></div><div className="inspection-facts"><div><span>Permit</span><strong>{selected.permitName ?? "—"}</strong></div><div><span>Scheduled</span><strong>{fmtDate(selected.scheduledDate)}</strong></div><div><span>Permit started</span><strong>{fmtDate(selected.permitStartDate)}</strong></div></div><div className="inspector-form"><label>Scheduled date<input type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} /></label><label>Inspection comments<textarea value={comments} onChange={(event) => setComments(event.target.value)} placeholder="Record site findings, corrective work, or approval notes…" /></label><button className="save-action" disabled={saving} onClick={() => void updateInspection({ comments, contoso_scheduleddate: scheduledDate, statuscode: selected.status ?? 1 }, "Inspection details saved.")}>{saving ? "Saving…" : "Submit inspection details"}</button><div className="inspector-actions"><button disabled={saving} onClick={() => void updateInspection({ statuscode: 330650002, comments, contoso_scheduleddate: scheduledDate }, "Inspection marked Passed.")}>Mark Passed</button><button className="danger-action" disabled={saving} onClick={() => void updateInspection({ statuscode: 330650003, comments, contoso_scheduleddate: scheduledDate }, "Inspection marked Failed.")}>Mark Failed</button><button disabled={saving} onClick={() => void updateInspection({ comments: null }, "Inspection comments cleared.")}>Clear Comments</button></div></div></> : <div className="empty">Select an inspection to begin.</div>}</div></section>
  </main>;
}
