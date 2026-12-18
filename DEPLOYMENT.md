# Thesis Circus — deployment guide

This repository uses two hosts because the backend is a long-running Express + Socket.IO server and stores uploaded files on disk:

- **Frontend:** Vercel (Next.js, directory `client`)
- **Backend:** Render (Express + Socket.IO, directory `server`)
- **Database:** MongoDB Atlas

Do not deploy the Express/Socket.IO backend as a Vercel Function. Vercel Functions are request-oriented and do not provide the persistent process and local disk this backend expects.

## 1. Prepare the repository

1. Extract this ZIP.
2. Push the complete `thesis-circus` folder contents to one GitHub repository. Keep `client/`, `server/`, and `render.yaml` at the repository root.
3. Do not commit `.env`, `.env.local`, credentials, `node_modules`, or `server/uploads`.

## 2. Deploy the backend on Render

1. Open https://render.com and connect your GitHub repository.
2. Choose **New → Blueprint** and select this repository. Render reads `render.yaml`.
3. The Blueprint creates `thesis-circus-api`. Its root directory is `server` and its health check is `/api/health`.
4. In the Render service's **Environment** page, set:
   - `MONGODB_URI`: a fresh MongoDB Atlas connection string. Prefer the `mongodb+srv://` URI from Atlas.
   - `DB_NAME`: `thesis_circus` (already supplied by the Blueprint).
   - `JWT_SECRET`: use a long, random secret. Render generates one in the Blueprint; keep it private.
   - `CLIENT_URL`: the exact production Vercel frontend origin, e.g. `https://your-client.vercel.app` (no trailing slash). Add additional trusted origins as a comma-separated list if needed.
   - `GOOGLE_CLIENT_ID`: the Google OAuth Web Client ID. Use the same ID in the frontend setting below.
   - `ADMIN_EMAILS`: the email address that should receive the admin role.
   - `ADMIN_PASSWORD`: a strong initial admin password. Keep it private. If the admin already exists, the server preserves its existing password; reset it through the app/database if needed.
5. In MongoDB Atlas, allow network access from the Render service's outbound IP addresses. Ensure the database user has read/write access to `thesis_circus`.
6. Deploy and wait for `/api/health` to return `{"ok":true}`.
7. Copy the Render service URL, e.g. `https://thesis-circus-api.onrender.com`.

**Persistent uploads:** The Blueprint uses a 1 GB Render persistent disk and the `starter` plan. This is intentional: profile pictures, PDFs, covers, and videos are written to `server/uploads`. Persistent disks are a paid Render feature. Do not remove the disk unless you first migrate uploads to object storage (S3, Cloudinary, etc.).

## 3. Deploy the frontend on Vercel

1. Open https://vercel.com/new and import the same GitHub repository.
2. Set **Root Directory** to `client`.
3. Framework preset: **Next.js**. Build command: `npm run build`. Install command: `npm install` (or leave Vercel's default). Leave output directory empty/default.
4. In Vercel → Project → Settings → Environment Variables, add these for **Production** (and Preview if you want preview deployments):
   - `NEXT_PUBLIC_API_URL` = the Render service URL from step 2, with no trailing slash.
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` = the same Google OAuth Web Client ID used by the backend.
5. Deploy or redeploy after adding variables.
6. Copy the production Vercel URL and update Render's `CLIENT_URL` to that exact origin. Save and redeploy the Render service.

## 4. Google OAuth configuration

In Google Cloud Console, open the OAuth 2.0 Web Client used by the app and add the production Vercel origin under **Authorized JavaScript origins**, e.g. `https://your-client.vercel.app`. Keep the same client ID in both `GOOGLE_CLIENT_ID` (Render) and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (Vercel). Do not expose a Google client secret in frontend variables.

## 5. Verify the full application

- Open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`; expect `{"ok":true}`.
- Open the Vercel frontend and test registration, login, `/api/auth/me`, Google sign-in, project creation, comments, notifications, file upload/download, feedback submission, and the admin Feedback tab.
- Feedback requires a signed-in account. The backend derives the submitter's name and email from the authenticated user; the browser does not supply identity fields. Admin feedback is fetched from `/api/admin/feedback`.
- Socket.IO notifications use the Render backend origin. The client also polls notifications as a fallback.

## Environment variable reference

### Render backend

| Name | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes | Fresh Atlas connection URI |
| `DB_NAME` | Yes | `thesis_circus` |
| `JWT_SECRET` | Yes | Long random secret |
| `CLIENT_URL` | Yes | Exact Vercel origin(s), comma-separated |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Same OAuth Web Client ID as frontend |
| `ADMIN_EMAILS` | Recommended | Comma-separated admin emails; first one is seeded if absent |
| `ADMIN_PASSWORD` | For first admin creation | Strong initial password |
| `PORT` | No | Render injects this automatically |

### Vercel frontend

| Name | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Render backend base URL, no trailing slash |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | For Google sign-in | Same OAuth Web Client ID as backend |

## Troubleshooting

- **CORS error:** `CLIENT_URL` must exactly match the frontend origin, including `https://` and without a trailing slash. Redeploy the backend after changing it.
- **Missing `MONGODB_URI`:** Set it in the Render backend service's Environment page, not in the Vercel frontend project. Redeploy the backend.
- **MongoDB timeout:** Check Atlas Network Access and database-user permissions.
- **Google sign-in fails:** Confirm both client IDs match and the Vercel origin is authorized in Google Cloud Console.
- **Uploads disappear:** Confirm the Render persistent disk is attached at `/opt/render/project/src/server/uploads`.
- **Frontend still calls localhost:** Set `NEXT_PUBLIC_API_URL` in Vercel and redeploy the frontend; `NEXT_PUBLIC_*` values are embedded at build time.

## Security

Credentials previously pasted into chat or screenshots should be treated as compromised. Rotate the MongoDB database-user password, JWT secret, and admin password before production deployment. Never upload `.env` files or paste secrets into chat, GitHub, screenshots, or client-side `NEXT_PUBLIC_*` variables.
