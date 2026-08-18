import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const orgUrl = (process.env.DATAVERSE_URL ?? "https://org27d90040.crm.dynamics.com").replace(/\/$/, "");

export type DataverseRow = Record<string, unknown>;

async function getToken(): Promise<string> {
  const tenant = process.env.DATAVERSE_TENANT_ID;
  const clientId = process.env.DATAVERSE_CLIENT_ID;
  const clientSecret = process.env.DATAVERSE_CLIENT_SECRET;

  if (tenant && clientId && clientSecret) {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "client_credentials",
      scope: `${orgUrl}/.default`,
    });
    const response = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`OAuth token request failed (${response.status})`);
    const data = (await response.json()) as { access_token?: string };
    if (!data.access_token) throw new Error("OAuth response did not contain an access token");
    return data.access_token;
  }

  // Local instructor fallback: use the already-authenticated Azure CLI identity.
  const azCommand = process.platform === "win32" ? "powershell.exe" : "az";
  const azArgs = process.platform === "win32"
    ? ["-NoProfile", "-Command", `az account get-access-token --resource '${orgUrl}' --query accessToken -o tsv`]
    : ["account", "get-access-token", "--resource", orgUrl, "--query", "accessToken", "-o", "tsv"];
  const { stdout } = await execFileAsync(azCommand, azArgs, { windowsHide: true });
  const token = stdout.trim();
  if (!token) throw new Error("No Dataverse token available. Configure client credentials or run az login.");
  return token;
}

export async function dataverseGet<T extends DataverseRow | { value: DataverseRow[] }>(path: string): Promise<T> {
  return dataverseRequest<T>("GET", path);
}

export async function dataversePatch(path: string, body: DataverseRow): Promise<void> {
  await dataverseRequest("PATCH", path, body);
}

async function dataverseRequest<T>(method: string, path: string, body?: DataverseRow): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${orgUrl}/api/data/v9.2/${path.replace(/^\//, "")}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "OData-Version": "4.0",
      "OData-MaxVersion": "4.0",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`Dataverse request failed (${response.status}): ${detail.slice(0, 300)}`);
    Object.assign(error, { status: response.status, detail, retryAfter: response.headers.get("Retry-After") });
    throw error;
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function odata(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  return query.toString();
}

export const dataverseOrgUrl = orgUrl;
