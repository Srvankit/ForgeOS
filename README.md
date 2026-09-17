# ForgeOS

Forge Better Software.

AI-powered developer productivity platform by Velorix Technologies.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run lint
npm run typecheck
npm run build
```

The Vite app proxies `/api` to the Spring Boot backend at `http://localhost:8080`. See [backend/README.md](backend/README.md) for Java 21, PostgreSQL, Redis, and API setup.

Set `VITE_USE_MOCK_API=true` only when you need the local dashboard mock instead of `GET /api/v1/dashboard`.

## Production deployment

The backend is deployed as the `forgeos-backend-nonv` Render web service. The Vite
frontend is deployed separately with Cloudflare Pages.

### Cloudflare Pages settings

Create a Pages project from this repository and use these build settings:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node.js version:** `20`

Set these variables in the Cloudflare Pages project (Production and Preview as
appropriate):

```text
VITE_API_BASE_URL=https://forgeos-backend-nonv.onrender.com/api/v1
VITE_USE_MOCK_API=false
```

If Supabase authentication/database integration is enabled for the deployment,
also set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the real project
values. The application reads these variables, but they are optional when that
integration is not configured.

`public/_redirects` keeps client-side React Router routes working on direct
navigation. `wrangler.toml` is Pages configuration only; it intentionally has no
Workers entry point or Workers-specific settings.

For a direct CLI deployment, build first and use the Pages command:

```bash
npm run build
npx wrangler pages deploy dist --project-name forgeos-frontend
```

Do not use `npx wrangler deploy`, which is the Workers deployment command and
causes Wrangler to inspect the Vite application as a Workers project.

### Render backend settings

After Cloudflare assigns the Pages hostname, set these variables on the Render
backend service:

```text
FORGEOS_FRONTEND_URL=https://your-project.pages.dev
FORGEOS_CORS_ORIGINS=https://your-project.pages.dev
```

For a custom Cloudflare domain, use that domain instead. If both the Pages
preview URL and custom domain are used, provide both origins as a comma-separated
value in `FORGEOS_CORS_ORIGINS`. Do not use `*`, because the API allows
credentials.

The Render blueprint intentionally contains only the backend service now. The
frontend build is owned by Cloudflare Pages.
