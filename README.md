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
- **Root directory:** `/` (the repository root)
- **Node.js version:** `20`

Do not set the Cloudflare Pages build command to `npx wrangler deploy`,
`npx wrangler pages deploy dist`, or any other deployment command. Cloudflare
Pages runs the build command itself and publishes the output directory. A
Wrangler deploy command inside the Pages build starts a second API deployment and
requires a separate API token with Pages write permission.

If the Cloudflare project exposes a separate **Deploy command** field and you
choose to deploy through that field instead of native Pages publishing, use
exactly:

```bash
npx wrangler pages deploy dist --project-name forgeos-frontend
```

Do not use `--forgeos`, `--forgeos forgeos-frontend`, or
`npx wrangler versions upload`. The first forms are not valid Wrangler options,
and Versions is a Workers feature, not a Pages deployment step. Prefer leaving
the Deploy command and Version command fields empty and using the native Pages
Git deployment.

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
navigation. The Git/Pages deployment does not require a `wrangler.toml` file.

For a direct CLI deployment, build first and use the Pages command:

```bash
npm run build
npx wrangler pages deploy dist --project-name forgeos-frontend
```

Do not use `npx wrangler deploy`, which is the Workers deployment command and
causes Wrangler to inspect the Vite application as a Workers project.

The Git/Pages integration does not need `CLOUDFLARE_API_TOKEN`. If that variable
was added to the Pages project only to run a deploy command, remove it. If a
separate CLI deployment is required, the token must be scoped to this account
and include the account permission **Cloudflare Pages: Edit**.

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
