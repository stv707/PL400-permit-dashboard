import { NextResponse } from "next/server";
import { dataverseGet, odata } from "../../../../server/dataverse";
import { normalizePermit } from "../../../../server/models";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid permit id" }, { status: 400 });
  try {
    const query = odata({
      $select: "contoso_permitid,contoso_name,contoso_startdate,contoso_newsize,statuscode",
      $expand: "contoso_PermitType($select=contoso_name),contoso_BuildSite($select=contoso_street1),contoso_permit_inspection($select=contoso_inspectionid,contoso_name,statuscode,contoso_scheduleddate,contoso_comments,_contoso_permit_value)",
    });
    const data = await dataverseGet<Record<string, unknown>>(`contoso_permits(${id})?${query}`);
    return NextResponse.json(normalizePermit(data));
  } catch (error) {
    const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : 500;
    return NextResponse.json({ error: status === 404 ? "Permit not found" : "Unable to load permit" }, { status });
  }
}
