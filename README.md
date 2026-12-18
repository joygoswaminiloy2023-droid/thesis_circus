# Thesis Circus

A student thesis/project sharing platform.

## Project layout

- `client/` — Next.js frontend (deploy to Vercel)
- `server/` — Express + Socket.IO backend (deploy to Render)
- `render.yaml` — Render Blueprint for the backend
- `DEPLOYMENT.md` — complete deployment instructions and environment-variable checklist

## Local development

### Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Fill the local `.env` values before starting the server.

### Frontend

```bash
cd client
cp .env.local.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_URL=http://localhost:5000` in `client/.env.local` for local development.

## Production

Deploy the frontend to Vercel with Root Directory `client`; deploy the backend to Render using the root `render.yaml` Blueprint. See [DEPLOYMENT.md](./DEPLOYMENT.md).
