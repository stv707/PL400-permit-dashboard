import { NextResponse } from "next/server";
import { dataverseGet, odata } from "../../../server/dataverse";
import { normalizeInspection } from "../../../server/models";

export async function GET() {
  try {
    const query = odata({
      $select: "contoso_inspectionid,contoso_name,statuscode,contoso_scheduleddate,contoso_comments,_contoso_permit_value",
      $expand: "contoso_Permit($select=contoso_name,contoso_startdate)",
      $orderby: "contoso_scheduleddate asc",
      $top: "100",
    });
    const data = await dataverseGet<{ value: Record<string, unknown>[] }>(`contoso_inspections?${query}`);
    return NextResponse.json({ value: data.value.map(normalizeInspection), count: data.value.length });
  } catch (error) {
    console.error("Inspection API error", error instanceof Error ? error.message : "unknown");
    const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : 500;
    return NextResponse.json({ error: "Unable to load inspections", status }, { status });
  }
}
