export type Inspection = {
  id: string;
  name: string;
  status: number | null;
  statusLabel: string;
  scheduledDate: string | null;
  comments: string | null;
  permitId: string | null;
  permitName: string | null;
  permitStartDate: string | null;
};

export type Permit = {
  id: string;
  name: string;
  startDate: string | null;
  newSize: number | null;
  permitType: string | null;
  buildSite: string | null;
  status: number | null;
  statusLabel: string;
  inspections: Inspection[];
};

export const statusLabels: Record<number, string> = {
  1: "Active",
  2: "Inactive",
  330650001: "Pending",
  330650002: "In Progress",
  330650003: "Failed",
  330650004: "Completed",
};

export function normalizeInspection(row: Record<string, unknown>): Inspection {
  const status = typeof row.statuscode === "number" ? row.statuscode : null;
  const permit = (row.contoso_Permit as Record<string, unknown> | undefined) ?? {};
  return {
    id: String(row.contoso_inspectionid ?? ""),
    name: String(row.contoso_name ?? "Unnamed inspection"),
    status,
    statusLabel: status === null ? "Unknown" : statusLabels[status] ?? `Status ${status}`,
    scheduledDate: typeof row.contoso_scheduleddate === "string" ? row.contoso_scheduleddate : null,
    comments: typeof row.contoso_comments === "string" ? row.contoso_comments : null,
    permitId: typeof row._contoso_permit_value === "string" ? row._contoso_permit_value : null,
    permitName: typeof permit.contoso_name === "string" ? permit.contoso_name : null,
    permitStartDate: typeof permit.contoso_startdate === "string" ? permit.contoso_startdate : null,
  };
}

export function normalizePermit(row: Record<string, unknown>): Permit {
  const inspections = Array.isArray(row.contoso_permit_inspection)
    ? row.contoso_permit_inspection.map((item) => normalizeInspection(item as Record<string, unknown>))
    : [];
  const type = row.contoso_PermitType as Record<string, unknown> | undefined;
  const site = row.contoso_BuildSite as Record<string, unknown> | undefined;
  const status = typeof row.statuscode === "number" ? row.statuscode : null;
  return {
    id: String(row.contoso_permitid ?? ""),
    name: String(row.contoso_name ?? "Unnamed permit"),
    startDate: typeof row.contoso_startdate === "string" ? row.contoso_startdate : null,
    newSize: typeof row.contoso_newsize === "number" ? row.contoso_newsize : null,
    permitType: typeof type?.contoso_name === "string" ? type.contoso_name : null,
    buildSite: typeof site?.contoso_street1 === "string" ? site.contoso_street1 : null,
    status,
    statusLabel: status === null ? "Unknown" : permitStatusLabels[status] ?? `Status ${status}`,
    inspections,
  };
}

export const permitStatusLabels: Record<number, string> = {
  1: "Active",
  2: "Inactive",
  330650001: "Locked",
  330650002: "Completed",
  330650003: "Canceled",
  330650004: "Expired",
};
