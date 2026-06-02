# Deployment Guide

This project is ready to deploy to free hosting:

- **Code** → GitHub
- **Backend image** → Docker Hub
- **Backend service + database** → Render
- **Frontend** → Vercel

Follow the steps in order — the backend must be live before you configure the
frontend, because the frontend needs the backend's public URL.

---

## 1. Push to GitHub

A git repository is already initialized with an initial commit.

```bash
# create an empty repo on github.com first, then:
git remote add origin https://github.com/<your-username>/inventory-order-management.git
git branch -M main
git push -u origin main
```

> The real `.env` file is git-ignored — only `.env.example` is committed, so no
> credentials are ever pushed.

---

## 2. Publish the backend image to Docker Hub

Render runs on `linux/amd64`, and so does Docker Hub's default puller, so build
for that platform explicitly (important on Apple Silicon / M-series Macs):

```bash
docker login

docker buildx build \
  --platform linux/amd64 \
  -t <your-dockerhub-username>/inventory-backend:latest \
  --push \
  ./backend
```

Your image link will be:
`https://hub.docker.com/r/<your-dockerhub-username>/inventory-backend`

---

## 3. Deploy the backend + database on Render

The repo includes a `render.yaml` blueprint that provisions a **free PostgreSQL
database** and a **Docker web service** wired together automatically.

1. Go to <https://dashboard.render.com> → **New** → **Blueprint**.
2. Connect your GitHub repo and select it. Render reads `render.yaml`.
3. Click **Apply**. Render creates `inventory-db` and `inventory-backend`.
4. When prompted (or under the service's **Environment** tab), set:
   - `CORS_ORIGINS` = `https://<your-vercel-app>.vercel.app`
     (you can use `*` temporarily, then tighten it after step 4).
5. Wait for the deploy to finish. Your backend URL will be:
   `https://inventory-backend-xxxx.onrender.com`
6. Confirm it is live: open `https://<backend-url>/api/health` → `{"status":"ok"}`
   and `https://<backend-url>/docs` for the API explorer.

`DATABASE_URL` is injected automatically from the managed database — no manual
copy/paste, and the app normalizes Render's `postgresql://` scheme for you.

> **Free tier note:** Render free web services sleep after inactivity; the first
> request after idling may take ~30–50s to wake. Free databases expire after 30
> days.

---

## 4. Deploy the frontend on Vercel

1. Go to <https://vercel.com> → **Add New** → **Project** and import your repo.
2. Set **Root Directory** to `frontend`.
3. Framework preset is auto-detected as **Vite** (build `npm run build`, output `dist`).
4. Add an **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-render-backend-url>`
     (no trailing slash)
5. Click **Deploy**. Your frontend URL will be:
   `https://<your-app>.vercel.app`

> `VITE_API_BASE_URL` is baked in at build time. If you change it later, trigger
> a redeploy.

---

## 5. Final wiring

1. Copy your Vercel URL.
2. In Render → `inventory-backend` → **Environment**, set
   `CORS_ORIGINS` to that exact URL and save (the service redeploys).
3. Open your Vercel URL and create a product, a customer, and an order.

---

## Submission checklist

| Item | Value |
| --- | --- |
| GitHub Repository | `https://github.com/<username>/inventory-order-management` |
| Backend Docker Hub Image | `https://hub.docker.com/r/<username>/inventory-backend` |
| Frontend Hosted URL | `https://<app>.vercel.app` |
| Backend API Hosted URL | `https://inventory-backend-xxxx.onrender.com` |
