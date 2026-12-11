# Jan Kalyan AI

Jan Kalyan AI is an independent research prototype for multilingual public-service assistance in Bengali, Hindi and English. It is not an official government website. The current implementation provides a grievance preview workflow and a responsive Next.js citizen dashboard.

The project concept and development are credited to Soumee Maity.

## GitHub Pages preview

The static, read-only frontend preview is published at [Jan Kalyan AI on GitHub Pages](https://soumee007.github.io/Jan-Kalyan-AI/). GitHub Pages cannot host the FastAPI backend: account and OTP flows, grievance submission and tracking, and live analytics are disabled there. Do not enter personal or complaint information. For the full application, deploy the Next.js frontend and FastAPI backend separately as described below.

## Project structure

- `frontend/` - Next.js, TypeScript and Tailwind citizen portal, including scholarship, employment, agriculture, pension/welfare, ration, utility, transport, complaints/legal and healthcare service directories
- `backend/` - FastAPI API and deterministic grievance preview
- `docs/` - Architecture and demonstration documentation
- `research/` - Research notes and evaluation materials

## Run locally

Backend configuration (first run):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe setup_admin.py
```

The setup command prompts locally for the administrator email, 10-digit mobile number, and password. It requires at least 12 password characters, generates a JWT secret, and provisions or resets the local administrator. It stores the password as a hash in the database, not in `.env`. The `.env` file is git-ignored; keep it private. Do not use the local setup command for production hosting. Configure production secrets in the host's private environment settings and set `LOKSETU_COOKIE_SECURE=true`.

Real OTP delivery requires an MSG91 account, an approved OTP template, and private `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID` values in `backend/.env`. Configure these yourself in the private file; never send keys in chat or commit them. Indian SMS delivery may require approved DLT sender/template registration. Administrator login sends OTP to the mobile saved by `setup_admin.py`; citizen registration verifies the supplied mobile. OTP challenges expire after five minutes, resend requests are throttled, and incorrect codes are limited.

Backend:

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Frontend:

```powershell
cd frontend
npm.cmd run dev
```

Open http://localhost:3000.
The Next.js server proxies `/api/*` to `API_BACKEND_ORIGIN`, which defaults to `http://127.0.0.1:8000`.

API documentation is available at http://localhost:8000/docs.

## Deploy the frontend to Vercel

From the repository root, run these commands in PowerShell:

```powershell
cd .\frontend
npm.cmd ci
npm.cmd run lint
npm.cmd run build
npx.cmd vercel
```

On the first run, sign in to Vercel and confirm the project setup and detected Next.js framework. This creates a preview deployment. When it is ready for production:

```powershell
npx.cmd vercel --prod
```

The URL printed by Vercel is the frontend URL. Vercel deploys only the Next.js frontend; it does not deploy the FastAPI backend or its database. Host the backend and a persistent database separately. In Vercel project settings, add `API_BACKEND_ORIGIN` with the backend's public HTTPS origin, then redeploy. The frontend proxies `/api/*` requests through that origin, preserving same-origin session cookies.

Configure backend secrets privately on the backend host: `LOKSETU_JWT_SECRET`, `LOKSETU_ADMIN_EMAIL`, `LOKSETU_ADMIN_MOBILE`, `LOKSETU_ADMIN_PASSWORD`, `LOKSETU_COOKIE_SECURE=true`, and, if using OTP delivery, `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID`. Never put credentials in Git or share them in chat. Start with an empty database or approved non-sensitive demonstration data; this prototype is not production-hardened for sensitive citizen information.

This is still a prototype, not production-hardened for sensitive citizen information. Do not import real citizen records; rate limiting, production monitoring, backup/restore procedures and a security review are still required. Public deployment should use an empty database or approved non-sensitive demonstration data.

## Verification

Backend tests:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -q
```

Frontend checks:

```powershell
cd frontend
npm run lint
npm run build
```

## Integration status

- Grievance preview: working prototype
- Scholarship directory: indicative scholarship search, criteria and document checklists
- Employment & Career Hub: official employment, apprenticeship and skill-service directory with preliminary pathways
- Agriculture & Farmer Welfare: scheme directory, profile-based discovery, document checklists and explicitly illustrative mandi prices
- Pension & Welfare: central pension guidance, West Bengal examples and a 36-state/UT coverage directory
- Ration & Food: state PDS portal directory, ONORC guidance and a typical document checklist
- Utilities & Municipal: electricity, water, property-tax and civic-service guidance with local complaint draft
- Transport Services: official driving licence, vehicle registration and challan links with checklists
- Complaints & Legal: police/cybercrime/RTI/CPGRAMS/legal-aid guidance and local draft preparation
- Intelligence Analytics: persistent grievance aggregates, privacy-thresholded filters and exports; admin-only APIs, access audit events, persisted exploratory forecast runs, evidence-backed category patterns, human-reviewed recommendations, deterministic read-only copilot queries, reproducible CSV/JSON/Excel/PDF reports, and a linked research/methodology page with explicit data-availability limits
- Bharat Government Gateway: searchable directory of official external government destinations with category filters and in-session saved links; links are not live-status checks or direct service integrations
- Camera Intelligence Centre: explicit browser-permission camera preview, local capture/download/discard, and stream cleanup; images are not uploaded
- Document Intelligence: browser-local PDF/JPEG/PNG signature checks and embedded camera; no OCR, document storage, or authenticity verification
- Authentication: environment-provisioned administrator login and citizen registration/login; passwords are Argon2-hashed, sessions use HTTP-only cookies, and MSG91 OTP is required for admin login and citizen mobile verification when gateway credentials and an approved template are configured
- Notification Center: empty event-backed inbox and browser-local preference controls; no delivery service is connected
- Consent & Privacy: current prototype data-flow transparency; no persistent consent ledger or data-rights API
- Audit & Security: honest security-readiness status; authentication, RBAC and audit storage are not configured
- Administration: read-only readiness inventory; management actions remain locked until authenticated persistence is available
- Healthcare scheme directory: indicative Central and West Bengal scheme discovery
- Document OCR and authorized verification: planned
- Government integration: pending authorized credentials and sandbox access

The prototype does not register official complaints, certify government documents, provide live vacancies or mandi prices, connect an LLM, or guarantee eligibility. Scheme rules and benefits must be confirmed with the official authority. The backend uses SQLite by default and accepts PostgreSQL through `DATABASE_URL`; SQLAlchemy creates the initial schema, but versioned database migrations are not configured. Authentication currently supports an environment-provisioned administrator and citizen accounts, not multi-department RBAC. MSG91 account credentials and an approved OTP template, verified district boundaries, scholarship/document datasets, production forecast evaluation, Redis, and government integrations must be configured before production use. Do not deploy it with sensitive citizen data.
