"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Inspection = { id: string; name: string; statusLabel: string; scheduledDate: string | null; comments: string | null };
type Permit = { id: string; name: string; startDate: string | null; newSize: number | null; permitType: string | null; buildSite: string | null; inspections: Inspection[] };
const fmtDate = (value: string | null) => value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value)) : "—";
const slug = (value: string) => value.toLowerCase().replaceAll(" ", "-");

export default function PermitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [permit, setPermit] = useState<Permit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { void params.then(({ id }) => fetch(`/api/permits/${id}`).then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error ?? "Unable to load permit"); setPermit(body); }).catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load permit")).finally(() => setLoading(false))); }, [params]);

  if (loading) return <main className="dashboard-shell"><p className="eyebrow">DATAVERSE WEB API</p><h1>Loading permit…</h1></main>;
  if (error || !permit) return <main className="dashboard-shell"><Link className="back-link" href="/">← Back to dashboard</Link><section className="alert"><strong>Unable to load permit.</strong> {error}</section></main>;
  return <main className="dashboard-shell detail-page">
    <Link className="back-link" href="/">← Back to dashboard</Link>
    <header className="detail-hero"><div><p className="eyebrow">PERMIT RECORD · ODATA $EXPAND</p><h1>{permit.name}</h1><p className="subtle">A related Dataverse record retrieved through a server-side Next.js route.</p></div><span className="live-chip">● LIVE DATA</span></header>
    <section className="detail-grid"><div className="panel facts-panel"><div className="panel-heading"><div><p className="eyebrow">PERMIT ATTRIBUTES</p><h2>Record summary</h2></div></div><dl className="facts"><Fact label="Permit type" value={permit.permitType}/><Fact label="Build site" value={permit.buildSite}/><Fact label="Start date" value={fmtDate(permit.startDate)}/><Fact label="New size" value={permit.newSize === null ? "—" : String(permit.newSize)}/><Fact label="Dataverse row ID" value={permit.id}/></dl></div><div className="panel architecture-panel"><div className="panel-heading"><div><p className="eyebrow">DECK 03 TRACE</p><h2>Request path</h2></div></div><div className="trace"><span>Browser detail page</span><b>↓</b><span>Next.js route handler</span><b>↓</b><span>Dataverse Web API</span><b>↓</b><span>OData $select + $expand</span></div></div></section>
    <section className="panel related-panel"><div className="panel-heading"><div><p className="eyebrow">RELATED TABLE</p><h2>Inspections for this permit</h2></div><span className="count">{permit.inspections.length}</span></div><div className="related-list">{permit.inspections.map((inspection) => <article className={`related-row ${inspection.statusLabel === "Failed" ? "failed-row" : inspection.statusLabel === "Passed" ? "passed-row" : inspection.statusLabel === "Pending" ? "pending-row" : ""}`} key={inspection.id}><div><strong>{inspection.name}</strong><small>{inspection.comments || "No comments"}</small></div><span className={`badge ${slug(inspection.statusLabel)}`}>{inspection.statusLabel}</span><time>{fmtDate(inspection.scheduledDate)}</time></article>)}{permit.inspections.length === 0 && <div className="empty">No related inspections were returned.</div>}</div></section>
  </main>;
}
function Fact({ label, value }: { label: string; value: string | null }) { return <div><dt>{label}</dt><dd>{value || "—"}</dd></div>; }
