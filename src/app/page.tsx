"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { InspectionScheduleChart, InspectionStatusChart, PermitTypeChart } from "./components/PermitCharts";

type Inspection = { id: string; name: string; statusLabel: string; scheduledDate: string | null; comments: string | null; permitName: string | null };
type Permit = { id: string; name: string; permitType: string | null; statusLabel: string; buildSite: string | null; startDate: string | null };

const monthLabel = (value: string) => new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(`${value}-01T00:00:00`));

export default function LandingPage() {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch("/api/inspections"), fetch("/api/permits")])
      .then(async ([inspectionResponse, permitResponse]) => {
        const inspectionData = await inspectionResponse.json();
        const permitData = await permitResponse.json();
        if (!inspectionResponse.ok || !permitResponse.ok) throw new Error(inspectionData.error ?? permitData.error ?? "Unable to load analytics");
        setInspections(inspectionData.value); setPermits(permitData.value);
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load analytics"));
  }, []);

  const statusPoints = useMemo(() => Object.entries(inspections.reduce<Record<string, number>>((result, item) => { result[item.statusLabel] = (result[item.statusLabel] ?? 0) + 1; return result; }, {})).map(([label, value]) => ({ label, value })), [inspections]);
  const typePoints = useMemo(() => Object.entries(permits.reduce<Record<string, number>>((result, item) => { const label = item.permitType ?? "Unclassified"; result[label] = (result[label] ?? 0) + 1; return result; }, {})).map(([label, value]) => ({ label, value })), [permits]);
  const schedulePoints = useMemo(() => {
    const grouped = inspections.reduce<Record<string, number>>((result, item) => { if (item.scheduledDate) { const key = item.scheduledDate.slice(0, 7); result[key] = (result[key] ?? 0) + 1; } return result; }, {});
    return Object.entries(grouped).sort(([left], [right]) => left.localeCompare(right)).map(([label, value]) => ({ label: monthLabel(label), value }));
  }, [inspections]);
  const pending = inspections.filter((item) => item.statusLabel === "Pending").length;
  const failed = inspections.filter((item) => item.statusLabel === "Failed").length;
  const activePermits = permits.filter((item) => item.statusLabel === "Active").length;

  return <main className="dashboard-shell landing-page">
    <header className="landing-hero"><div><p className="eyebrow">PL-400 · PERMIT OPERATIONS</p><h1>Permit intelligence, at a glance.</h1><p className="hero-copy">A live operational view of permits, sites, and inspection workload from your Dataverse environment.</p></div><div className="hero-actions"><Link className="primary-action" href="/permits">Open Permit Dashboard <span>→</span></Link><Link className="secondary-action" href="/inspector">Inspector workspace</Link></div></header>
    {error && <section className="alert"><strong>Dataverse request failed.</strong> {error}</section>}
    <section className="stat-grid landing-stats"><div className="stat-card"><div className="stat-dot blue"/><p>Total permits</p><strong>{permits.length}</strong><small>live Dataverse records</small></div><div className="stat-card"><div className="stat-dot green"/><p>Active permits</p><strong>{activePermits}</strong><small>currently in progress</small></div><div className="stat-card"><div className="stat-dot amber"/><p>Pending inspections</p><strong>{pending}</strong><small>need inspector attention</small></div><div className="stat-card"><div className="stat-dot red"/><p>Failed inspections</p><strong>{failed}</strong><small>need follow-up</small></div></section>
    <section className="chart-grid"><div className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">WORKLOAD MIX</p><h2>Inspection status</h2></div></div><div className="chart-body doughnut-body">{statusPoints.length ? <InspectionStatusChart points={statusPoints}/> : <div className="empty">Waiting for inspection data…</div>}</div></div><div className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">PORTFOLIO</p><h2>Permits by type</h2></div></div><div className="chart-body">{typePoints.length ? <PermitTypeChart points={typePoints}/> : <div className="empty">Waiting for permit data…</div>}</div></div><div className="panel chart-panel chart-wide"><div className="panel-heading"><div><p className="eyebrow">SCHEDULE</p><h2>Inspection demand by month</h2></div></div><div className="chart-body schedule-body">{schedulePoints.length ? <InspectionScheduleChart points={schedulePoints}/> : <div className="empty">No scheduled inspections found.</div>}</div></div></section>
    <section className="landing-nav"><Link className="nav-card" href="/permits"><span className="nav-icon">⌂</span><span><strong>Permit Dashboard</strong><small>Review permit records, sites, types, and related inspections.</small></span><b>→</b></Link><Link className="nav-card inspector-nav" href="/inspector"><span className="nav-icon">✓</span><span><strong>Inspector Workspace</strong><small>Work through pending inspections and record results or comments.</small></span><b>→</b></Link></section>
  </main>;
}
