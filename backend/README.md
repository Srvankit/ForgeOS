# ForgeOS Backend

Java 21 / Spring Boot 3 modular monolith for ForgeOS.

## Prerequisites

- Java 21
- Maven 3.9+
- Docker (for PostgreSQL, Redis, and integration tests)

## Local infrastructure

From `backend/`:

```bash
docker compose up -d
```

This starts PostgreSQL on `5432` and Redis on `6379`. Flyway runs automatically when the application starts.

## Configuration

Copy `backend/.env.example` and export the values, or set them in your shell. Production must supply:

- `FORGEOS_DB_URL`, `FORGEOS_DB_USERNAME`, `FORGEOS_DB_PASSWORD`
- `FORGEOS_REDIS_HOST` (and port/password as needed)
- `FORGEOS_JWT_SECRET` (at least 32 characters)
- `FORGEOS_CORS_ORIGINS` (explicit origins, never `*`)

Optional local bootstrap (creates a user only when both email and password are set):

- `FORGEOS_LOCAL_BOOTSTRAP_EMAIL`
- `FORGEOS_LOCAL_BOOTSTRAP_PASSWORD`

Do not commit secrets.

## Run the API

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

- API: `http://localhost:8080/api/v1`
- Health: `http://localhost:8080/actuator/health`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

Register, then call the dashboard with the returned access token:

```bash
curl -s -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"dev@example.com\",\"password\":\"local-dev-pass\",\"displayName\":\"Dev\"}"

curl -s http://localhost:8080/api/v1/dashboard \
  -H "Authorization: Bearer <accessToken>"
```

`GET /api/v1/dashboard` is scoped to the authenticated user's first active workspace unless `workspaceId` is supplied. Cross-workspace IDs are rejected.

Dashboard metrics, activity, AI summary, and system-health samples come from an isolated read-model adapter until analytics domains exist. Project rows are loaded from PostgreSQL for the authorized workspace.

## Tests

Unit tests (no Docker):

```bash
mvn test
```

Integration tests (Testcontainers PostgreSQL + Redis):

```bash
mvn verify
```

## Frontend

The Vite app proxies `/api` to `http://localhost:8080`. Set `VITE_USE_MOCK_API=true` only if you need the previous dashboard mock. Store an access token in `localStorage` as `forgeos.accessToken` after calling the auth API.
