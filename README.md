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
