# PL-400 Permit Dashboard

A Next.js demonstration dashboard for the PL-400 Permit Management application. It provides a read-only operational view over Microsoft Dataverse data in the **PL400 Development** environment.

> The included Malaysian permit records are synthetic training data. They are intentionally realistic for demonstrations but do not represent real people or live permit applicants.

## Application purpose

The dashboard demonstrates how a professional web application can consume an existing Power Platform/Dataverse business application without replacing the Dataverse data model.

It presents:

- A live inspection queue.
- KPI cards for total, pending, failed, and scheduled inspections.
- Filtering by inspection status.
- A permit list with permit type, build-site, and start-date context.
- Permit detail pages.
- Related inspections for each permit.
- Server-side Dataverse Web API access through Next.js route handlers.
- OData `$select`, `$expand`, `$orderby`, and filtered read operations.

The application is intentionally read-only. It does not create, update, or delete Dataverse records.

## Business scenario

The underlying Permit Management model represents a Malaysian permit workflow:

```text
Contact
   └──< Permit
          ├── Permit Type
          ├── Build Site
          └──< Inspection
```

The current training dataset contains:

| Dataverse table | Records | Purpose |
|---|---:|---|
| Contact | 6 | Fictional Malaysian applicants |
| Permit Type | 5 | Construction, renovation, electrical, plumbing, and signage categories |
| Build Site | 8 | Malaysian addresses in Kuala Lumpur, Selangor, Johor, Penang, Sarawak, and Sabah |
| Permit | 12 | Permit transactions linked to applicants, types, and sites |
| Inspection | 20 | Initial/final inspections with Pending, Passed, and Failed statuses |

## User experience

### Dashboard (`/`)

The home page loads permits and inspections concurrently from the application API routes. It displays:

- **Total inspections**
- **Pending inspections**
- **Failed inspections**
- **Inspections with a scheduled date**
- A filterable inspection queue
- A permit list linking to detail pages
- A refresh action and last-refresh timestamp

### Permit detail (`/permits/[id]`)

A permit detail page displays:

- Permit name
- Permit type
- Build site
- Start date
- New size
- Dataverse row ID
- Related inspections
- Inspection status, comments, and scheduled date

## Technical architecture

```text
Browser
   ↓
Next.js App Router pages
   ↓
Next.js server route handlers
   ↓
Dataverse Web API v9.2
   ↓
PL400 Development environment
```

### Frontend

- Next.js 16
- React 19
- TypeScript
- App Router
- CSS in `src/app/globals.css`

### API routes

| Route | Purpose |
|---|---|
| `GET /api/permits` | Reads permits with Permit Type and Build Site expansions |
| `GET /api/permits/[id]` | Reads one permit and its related inspections |
| `GET /api/inspections` | Reads inspections with related Permit information |

### Server integration

`src/server/dataverse.ts` obtains a Dataverse access token and performs server-side Web API requests. The preferred production path uses OAuth client credentials. The local instructor fallback uses the authenticated Azure CLI identity.

`src/server/models.ts` normalizes Dataverse rows into frontend-safe models.

## Environment configuration

Create a local `.env` file when using application credentials. Never commit `.env` or secrets.

```env
DATAVERSE_URL=https://org27d90040.crm.dynamics.com
DATAVERSE_TENANT_ID=<tenant-id>
DATAVERSE_CLIENT_ID=<application-client-id>
DATAVERSE_CLIENT_SECRET=<application-client-secret>
```

For local instructor development, the server can use the Azure CLI fallback:

```bash
az login
az account get-access-token \
  --resource https://org27d90040.crm.dynamics.com/ \
  --query accessToken \
  -o tsv
```

The application should be configured with least-privilege Dataverse permissions and should target the Development environment only during demonstrations.

## Local development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Run the production build:

```bash
npm run build
npm run start
```

Run linting:

```bash
npm run lint
```

## Expected behavior

When Dataverse authentication and permissions are correct:

1. The home page loads the current Permit and Inspection rows.
2. KPI values reflect the live Dataverse response.
3. Status filtering changes the displayed inspection rows locally.
4. Selecting a permit opens a detail page.
5. The detail page retrieves related inspections through an OData `$expand` query.
6. Dataverse errors are shown as a retryable dashboard alert rather than exposing tokens or raw credentials.

If authentication is unavailable, the API routes return a controlled error and the dashboard displays a retry message.

## PL-400 teaching objectives

This application is intended to demonstrate:

- Separating a web presentation layer from Dataverse.
- Reading Dataverse data through the Web API.
- Using logical table names and lookup navigation properties.
- Expanding related rows with OData.
- Normalizing Dataverse option-set labels for a frontend.
- Building a read-only operational dashboard.
- Keeping credentials on the server rather than in browser code.
- Designing a realistic permit and inspection data model.

## Repository structure

```text
src/
├── app/
│   ├── api/
│   │   ├── inspections/route.ts
│   │   └── permits/
│   │       ├── route.ts
│   │       └── [id]/route.ts
│   ├── permits/[id]/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
└── server/
    ├── dataverse.ts
    └── models.ts
```

## Security and scope

- Do not commit `.env`, tokens, client secrets, or Azure CLI output.
- Do not expose access tokens to client-side JavaScript.
- Keep the Dataverse URL and tenant explicit.
- Use a Development environment for demonstrations.
- Use read-only permissions for this dashboard unless a future feature explicitly requires controlled mutations.
- The dashboard is not a permit-approval system and does not replace the Power Apps Permit Management application.

## Future extensions

Potential next steps include:

- Permit status filters and summary cards.
- Applicant and build-site search.
- Inspection calendar views.
- Server-side pagination.
- Dataverse error telemetry without sensitive data.
- Role-aware access control.
- Controlled write operations for scheduling or updating inspection status.
- Automated tests for model normalization and API error handling.

## License

This project is intended for PL-400 training and demonstration use. Add a project-specific license before redistributing it publicly.
