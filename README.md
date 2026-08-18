# PL-400 Permit Dashboard

A read-only Next.js dashboard that displays Permit Management data from Microsoft Dataverse.

This project is intended for PL-400 students to clone, configure against their own Dataverse environment, and use as a web-development demonstration.

## What the app demonstrates

- Reading Dataverse data through the Dataverse Web API.
- Using Next.js server-side API routes.
- Reading Permit and Inspection rows.
- Expanding related Permit Type, Build Site, and Permit records with OData.
- Displaying live inspection status, scheduled dates, comments, and permit details.
- Keeping Dataverse credentials on the server instead of exposing them in browser code.

The app is **read-only**. It does not create, update, or delete Dataverse records.

## Prerequisites

Install the following before starting:

- Node.js 20 or later
- npm
- A Dataverse environment containing the Permit Management tables
- Either:
  - Azure CLI authenticated to the correct tenant, or
  - An Entra application with permission to read Dataverse data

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

The dashboard should show:

- Inspection totals
- Pending and failed inspection counts
- Scheduled inspections
- A filterable inspection queue
- A list of permits

Select a permit to open its detail page and view related inspections.

## API routes

The browser calls the local Next.js routes below. The routes call Dataverse from the server.

| Route | Purpose |
|---|---|
| `GET /api/permits` | Loads permits with Permit Type and Build Site data |
| `GET /api/permits/[id]` | Loads one permit and related inspections |
| `GET /api/inspections` | Loads inspections with related Permit data |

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

## Student exercise

After running the dashboard successfully:

1. Identify the Dataverse environment used by your local instance.
2. Inspect the OData queries in the API route files.
3. Compare the frontend fields with your live Dataverse schema.
4. Add a new read-only metric to the dashboard.
5. Add a filter or summary based on your own data.
6. Test the app with a different Dataverse environment.

Keep the application read-only unless you have explicitly designed, secured, and tested a separate write operation.
