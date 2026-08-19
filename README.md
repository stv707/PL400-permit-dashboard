# PL-400 Permit Dashboard

A Next.js Permit Management experience that displays Dataverse analytics, provides a permit dashboard, and gives inspectors a focused workspace for updating inspection results and comments.

This project is intended for PL-400 students to clone, configure against their own Dataverse environment, and use as a web-development demonstration.

## What the app demonstrates

- Reading Dataverse data through the Dataverse Web API.
- Using Next.js server-side API routes.
- Reading Permit and Inspection rows.
- Expanding related Permit Type, Build Site, and Permit records with OData.
- Displaying live inspection status, scheduled dates, comments, and permit details.
- Keeping Dataverse credentials on the server instead of exposing them in browser code.
- Using Chart.js for status, permit-type, and inspection-schedule charts.
- Updating an Inspection status, scheduled date, or comments from the Inspector workspace.

The landing page and Permit Dashboard are read-focused. The Inspector workspace performs controlled updates to existing Inspection rows only; it does not create or delete Dataverse records.

## Prerequisites

Install the following before starting:

- Node.js 20 or later
- npm
- A Dataverse environment containing the Permit Management tables
- Either:
  - Azure CLI authenticated to the correct tenant, or
  - An Entra application with permission to read Dataverse data; update permission is also required for Inspector actions

The app expects these Dataverse tables and columns:

- `contoso_permit`
- `contoso_permittype`
- `contoso_buildsite`
- `contoso_inspection`

The application can run with different data from the instructor environment. It does not require the Malaysian sample records used in class.

## Clone and install

```bash
git clone git@github.com:stv707/PL400-permit-dashboard.git
cd PL400-permit-dashboard
npm install
```

If SSH cloning is not configured, use HTTPS:

```bash
git clone https://github.com/stv707/PL400-permit-dashboard.git
cd PL400-permit-dashboard
npm install
```

## Download and import the Permit Management sample data

This repository includes a cleaned Configuration Migration package for the
classroom Permit Management scenario:

```text
seed-data/PermitManagementData.zip
```

The package contains these related Dataverse tables and sample records:

| Table | Records |
|---|---:|
| Contact | 6 |
| Permit Type | 5 |
| Build Site | 8 |
| Permit | 12 |
| Inspection | 20 |

### Download the package

If you cloned the repository, the file is already available at:

```text
seed-data/PermitManagementData.zip
```

Alternatively, download it from GitHub using the **Raw** or **Download raw
file** option for [`seed-data/PermitManagementData.zip`](seed-data/PermitManagementData.zip).

### Import the data

Import the Permit Management solution into your own Development environment
before importing the data package. The five tables and their lookup columns
must already exist.

1. Open the official Microsoft **Configuration Migration Tool**.
2. Choose **Import data**.
3. Select `seed-data/PermitManagementData.zip`.
4. Sign in to your own Dataverse environment.
5. Confirm the target environment carefully; do not use the instructor's
   environment for student work.
6. Start the import and wait for it to complete.

The relationship chain is:

```text
Permit Type ─┐
Build Site  ─┼──> Permit ───> Inspection
Contact     ─┘
```

Do not import the tables manually in a different order. Configuration
Migration uses the exported lookup metadata to preserve these relationships.

### Verify the imported data

After import, confirm these counts in the Permit Management model-driven app
or through Dataverse:

```text
Permit Types: 5
Build Sites: 8
Contacts: 6
Permits: 12
Inspections: 20
```

Also verify that:

- Every Permit has a Permit Type.
- Every Permit has a Build Site.
- Every Permit has a Contact.
- Every Inspection has a Permit.

The package contains fictional classroom data. Do not modify the package to
add credentials, passwords, access tokens, or real personal data.

## Find your Dataverse URL

Do not copy the instructor's Dataverse URL. Find the URL for your own environment.

### Option 1: Power Platform admin center

1. Open the Power Platform admin center.
2. Select the environment you want to use.
3. Open the environment details.
4. Copy the **Environment URL** or **Organization URL**.
5. Use the URL without the trailing slash.

Example format:

```text
https://yourorg.crm.dynamics.com
```

### Option 2: PAC CLI

After authenticating PAC CLI, run:

```bash
pac org who
```

Use the value shown as `Org URL`.

### Option 3: Azure CLI token check

```bash
az login
az account get-access-token \
  --resource https://yourorg.crm.dynamics.com/ \
  --query accessToken \
  -o tsv
```

Use your own organization URL in place of `https://yourorg.crm.dynamics.com/`.

## Configure the environment

Copy the sample file to a local environment file:

```bash
cp .env.sample .env.local
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.sample .env.local
```

Edit `.env.local` and replace the placeholder Dataverse URL:

```env
DATAVERSE_URL=https://yourorg.crm.dynamics.com
```

Never commit `.env.local`, `.env`, client secrets, access tokens, or other credentials.

## Authentication options

### Option A: Azure CLI for student development

This is the simplest option for local learning:

```bash
az login
az account get-access-token \
  --resource https://yourorg.crm.dynamics.com/ \
  --query accessToken \
  -o tsv
```

The application uses the authenticated Azure CLI identity when the client-credential variables are not configured.

Make sure the signed-in account has permission to read the Dataverse tables.

### Option B: Entra application credentials

For a server or shared development machine, configure all three values in `.env.local`:

```env
DATAVERSE_TENANT_ID=your-tenant-guid
DATAVERSE_CLIENT_ID=your-application-client-id
DATAVERSE_CLIENT_SECRET=your-local-secret
```

Use least-privilege permissions. Do not place these values in frontend code or commit them to Git.

## Run the dashboard

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The landing page should show:

- Permit and inspection KPI cards
- Inspection status distribution
- Permit counts by Permit Type
- Scheduled inspection demand by month
- Links to the Permit Dashboard and Inspector Workspace

### Permit Dashboard (`/permits`)

The Permit Dashboard shows a filterable inspection queue, permit list, Permit Type, Build Site, scheduled dates, and related permit detail pages.

### Inspector Workspace (`/inspector`)

The Inspector Workspace is based on the Inspector Canvas App. It provides:

- A Pending, Failed, Passed, or All inspection queue.
- Inspection detail with related Permit context.
- Scheduled-date editing.
- Inspection comments editing.
- Submit inspection details.
- Mark Passed.
- Mark Failed.
- Clear Comments.

These actions update existing Dataverse Inspection rows through the server-side PATCH route.

Select a permit to open its detail page and view related inspections.

## API routes

The browser calls the local Next.js routes below. The routes call Dataverse from the server.

| Route | Purpose |
|---|---|
| `GET /api/permits` | Loads permits with Permit Type and Build Site data |
| `GET /api/permits/[id]` | Loads one permit and related inspections |
| `GET /api/inspections` | Loads inspections with related Permit data |
| `PATCH /api/inspections/[id]` | Updates an existing Inspection status, date, or comments |

If authentication or table access fails, the dashboard displays a retryable error message.

## Troubleshooting

### The dashboard shows a Dataverse error

Check the following:

1. `DATAVERSE_URL` is your environment URL, not the instructor's URL.
2. The URL does not have a trailing slash.
3. Azure CLI is logged in to the correct tenant and account.
4. The account or application can read Dataverse data.
5. The required tables exist in the selected environment.
6. The logical table and column names match the application.
7. The application identity has Dataverse update permission if using Inspector actions.

### The dashboard is empty

The app does not create sample data. Check whether your environment contains rows in:

- Permit
- Permit Type
- Build Site
- Inspection

You can use a model-driven app, Power Apps, PAC CLI, or Dataverse MCP to inspect the rows.

### The permit page has no related inspections

Confirm that the Inspection table's Permit lookup is populated and points to the same Permit table used by the app.

### The browser cannot connect to the local app

Confirm that the development server is running:

```bash
npm run dev
```

Then open `http://localhost:3000` again.

## Validate the project

Run the production build:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

## Project structure

```text
src/
├── app/
│   ├── api/
│   │   ├── inspections/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   └── permits/
│   │       ├── route.ts
│   │       └── [id]/route.ts
│   ├── components/PermitCharts.tsx
│   ├── inspector/page.tsx
│   ├── permits/page.tsx
│   └── permits/[id]/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
└── server/
    ├── dataverse.ts
    └── models.ts
```

## Student exercise

After running the dashboard successfully:

1. Identify the Dataverse environment used by your local instance.
2. Inspect the OData queries in the API route files.
3. Compare the frontend fields with your live Dataverse schema.
4. Add a new read-only metric to the dashboard.
5. Add a filter or summary based on your own data.
6. Test the app with a different Dataverse environment.
7. Add a new read-only chart or KPI.
8. Review the Inspector PATCH route and explain its security implications.

Keep future write operations narrowly scoped to existing records and test them in a Development environment first. The current Inspector Workspace only updates Inspection records.
