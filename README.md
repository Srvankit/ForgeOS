
# ForgeOS

**Forge Better Software.**

AI-powered developer productivity platform by **Velorix Technologies**.

---

## 🚀 About ForgeOS

ForgeOS is an AI-powered developer productivity platform designed to streamline software development workflows and help developers build better software.

## 🛠️ Local Development

```bash
npm install
npm run dev
```

Run quality checks:

```bash
npm run lint
npm run typecheck
npm run build
```

The Vite app proxies `/api` to the Spring Boot backend at `http://localhost:8080`. See [backend/README.md](backend/README.md) for Java 21, PostgreSQL, Redis, and API setup.

Set `VITE_USE_MOCK_API=true` only when you need the local dashboard mock instead of `GET /api/v1/dashboard`.

---

## 🌐 Production Deployment

The backend is deployed as the `forgeos-backend-nonv` Render web service. The Vite frontend is deployed separately with Cloudflare Pages.

### Cloudflare Pages Settings

Create a Pages project from this repository and use these build settings:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node.js version:** `20`

Set these variables in the Cloudflare Pages project (Production and Preview as appropriate):

```text
VITE_API_BASE_URL=https://forgeos-backend-nonv.onrender.com/api/v1
VITE_USE_MOCK_API=false
```

If Supabase authentication/database integration is enabled for the deployment, also set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the real project values. The application reads these variables, but they are optional when that integration is not configured.

`public/_redirects` keeps client-side React Router routes working on direct navigation. `wrangler.toml` is Pages configuration only; it intentionally has no Workers entry point or Workers-specific settings.

For a direct CLI deployment, build first and use the Pages command:

```bash
npm run build
npx wrangler pages deploy dist --project-name forgeos-frontend
```

Do not use `npx wrangler deploy`, which is the Workers deployment command and causes Wrangler to inspect the Vite application as a Workers project.

### Render Backend Settings

After Cloudflare assigns the Pages hostname, set these variables on the Render backend service:

```text
FORGEOS_FRONTEND_URL=https://your-project.pages.dev
FORGEOS_CORS_ORIGINS=https://your-project.pages.dev
```

For a custom Cloudflare domain, use that domain instead. If both the Pages preview URL and custom domain are used, provide both origins as a comma-separated value in `FORGEOS_CORS_ORIGINS`. Do not use `*`, because the API allows credentials.

The Render blueprint intentionally contains only the backend service now. The frontend build is owned by Cloudflare Pages.

---

## 🌍 GrowthX × AWS Off Campus

Proud to participate in the **GrowthX Off Campus Event, powered by AWS**.

This initiative encourages students and aspiring developers to explore technology, build innovative projects, share their work, and connect with the developer community.

As part of this initiative, I'm sharing ForgeOS — my journey of building an AI-powered developer productivity platform.

**Event Organizers & Community:**
- GrowthX
- AWS Developers

### 🎟️ Join the Initiative

Interested in participating in the GrowthX Off Campus initiative?

**My Off Campus Referral Code:**

# `RZZBCN`

Use this code when participating in the event.

---

### Connect & Explore

- **GitHub:** [Explore ForgeOS](https://github.com/Srvankit/ForgeOS)
- **GrowthX:** [GrowthX Community](https://growthx.club/)
- **AWS Developers:** [AWS Developer Community](https://aws.amazon.com/developer/)

---

*Building, learning, and sharing — one project at a time.*

**#GrowthX #AWS #OffCampus #BuildInPublic #DeveloperCommunity**
