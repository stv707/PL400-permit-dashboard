import { NextResponse } from "next/server";
import { dataverseGet, odata } from "../../../server/dataverse";
import { normalizePermit } from "../../../server/models";

export async function GET() {
  try {
    const query = odata({
      $select: "contoso_permitid,contoso_name,contoso_startdate,contoso_newsize,statuscode,_contoso_permittype_value,_contoso_buildsite_value",
      $expand: "contoso_PermitType($select=contoso_name),contoso_BuildSite($select=contoso_street1)",
      $orderby: "contoso_startdate desc",
      $top: "100",
    });
    const data = await dataverseGet<{ value: Record<string, unknown>[] }>(`contoso_permits?${query}`);
    return NextResponse.json({ value: data.value.map(normalizePermit), count: data.value.length });
  } catch (error) {
    console.error("Permit API error", error instanceof Error ? error.message : "unknown");
    const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : 500;
    return NextResponse.json({ error: "Unable to load permits", status }, { status });
  }
}
