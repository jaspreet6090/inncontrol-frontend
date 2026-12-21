# InnControl

Hostel, PG and flat management: properties → floors → rooms → beds, tenants, rent dues and payments, expenses, finance reports, CRM, mess menu and staff (warden) permissions.

One Next.js 15 app holds both parts:

- **Frontend:** `src/app` (App Router, TanStack Query, shadcn/ui)
- **Backend API:** `src/server`, served at `/api` through `src/app/api/[[...route]]/route.ts` (Hono, Mongoose and MongoDB)

## Getting started

```bash
cp .env.example .env.local   # fill in MONGODB_URI, JWT_SECRET, CRON_SECRET
npm install
npm run dev
```

Open <http://localhost:3000>.

For database setup, restoring the backup, deploying on Vercel, the custom domain and the optional email/upload/AI services, see **[docs/BACKEND_SETUP.md](docs/BACKEND_SETUP.md)**.
