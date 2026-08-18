import { NextResponse } from "next/server";
import { dataversePatch } from "../../../../server/dataverse";

const allowedStatus = new Set([1, 330650001, 330650002, 330650003, 330650004]);

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid inspection id" }, { status: 400 });
  try {
    const body = await request.json() as { statuscode?: unknown; comments?: unknown; contoso_scheduleddate?: unknown };
    const update: Record<string, unknown> = {};
    if (typeof body.statuscode === "number" && allowedStatus.has(body.statuscode)) update.statuscode = body.statuscode;
    if (typeof body.comments === "string" || body.comments === null) update.contoso_comments = body.comments;
    if (typeof body.contoso_scheduleddate === "string") update.contoso_scheduleddate = body.contoso_scheduleddate;
    if (!Object.keys(update).length) return NextResponse.json({ error: "No valid inspection changes supplied" }, { status: 400 });
    await dataversePatch(`contoso_inspections(${id})`, update);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Inspection update error", error instanceof Error ? error.message : "unknown");
    const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : 500;
    return NextResponse.json({ error: status === 404 ? "Inspection not found" : "Unable to update inspection" }, { status });
  }
}
