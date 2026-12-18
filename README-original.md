# Thesis Circus

Thesis and project hub for university students. Next.js + Tailwind frontend, Node.js/Express backend, MongoDB native driver (no Mongoose), Socket.io for live notifications.

## 1. Backend

```bash
cd server
npm install
cp .env.example .env     # then fill it in
npm run dev
```

`server/.env`

| Variable | What to put |
|---|---|
| `MONGODB_URI` | Your Atlas cluster link |
| `DB_NAME` | Your database name |
| `JWT_SECRET` | Any long random string |
| `GOOGLE_CLIENT_ID` | Google OAuth **Web client ID** |
| `ADMIN_EMAILS` | Comma separated admin emails. The first one is created on startup with `ADMIN_PASSWORD` |
| `CLIENT_URL` | `http://localhost:3000` (your deployed frontend URL in production) |

Collections and indexes are created automatically on first start.

## 2. Frontend

```bash
cd client
npm install
cp .env.local.example .env.local   # fill in
npm run dev
```

`client/.env.local`: `NEXT_PUBLIC_API_URL` (backend URL) and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (same ID as the backend).

## 3. Google login

Only the **Client ID** is needed (the secret is not used, because the ID token is verified on the server).
Google Cloud Console > APIs & Services > Credentials > Create OAuth client ID > Web application.
Add `http://localhost:3000` (and your live domain) under **Authorized JavaScript origins**.

## 4. Admin

Sign in at `/login` with the first `ADMIN_EMAILS` address and `ADMIN_PASSWORD`, then open **Admin panel** from the avatar menu. Any Google account whose email is in `ADMIN_EMAILS` also becomes admin.

## How the rules are enforced (server side)

- Every `/api` route except register/login/google needs a valid JWT. Paper, video and cover files are served from `/api/files/...` and also need the token.
- Writes (submit, rate, comment) need a complete profile (name, dept, batch, email) and no active restriction.
- Banned users are blocked on every request and cannot sign in. Restrictions expire by themselves.
- Admin routes check `role === 'admin'` in the database on each request.
- A new comment or rating notifies only the project owner. An owner reply or reaction notifies only that commenter. Each user has a private socket room, so nobody else receives the event.
- Ranking uses a weighted score, `(votes x average + 3 x 3) / (votes + 3)`, so one 5 star vote does not beat a project with many good ratings.

## Production notes

Uploads are saved to `server/uploads`. Use a persistent disk (or move to S3/Cloudinary) if your host wipes the filesystem on deploy.

## Website feedback

The floating **Feedback** button (and footer button) posts to `/api/feedback`. Feedback is available to signed-in users. The backend reads the sender name and email from the verified login token, so users never type those details and cannot spoof another account. Every message is saved in MongoDB and appears in **Admin panel > Feedback**. No email or SMTP configuration is required.

## Views and notifications

- A view is counted by `POST /api/projects/:id/view`. One person = one view per project (a unique database index enforces it), and the owner's own visits never count. Opening a project (`GET`) no longer changes the number.
- Old view numbers were inflated and cannot be repaired. To start clean once, run `npm run reset-views` inside `server/`.
- Notifications arrive over a socket and a 20 second poll as backup, so they work even where websockets are blocked. Owners get one for each new view, rating, comment and reply.

## Concept search

Search understands ideas, not just words. `IoT`, `AI/ML`, `web application`, `cybersecurity`, `bridge`, `fabric`... are expanded into related terms (see `server/utils/concepts.js`) and matched against title, tags and description, then ranked by "Best match". Add your own concepts to that file.

## Fun stuff

- Lottie animations are in `client/lib/lottie/` (original, hand-built). Swap in any file from LottieFiles with the same name.
- Funny GIFs: paste image URLs into `client/lib/media.js` (404 page, feedback thank-you).
- Fun facts per department and all the jokes live in `client/lib/funFacts.js`.
