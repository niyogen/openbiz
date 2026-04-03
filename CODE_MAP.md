# NiyoGen Code Map
**Phase 10:** Docker Fleet Integration & E2E Validation Completed

## Domain: The Builder Wizard (Frontend)
- `builder-ui/src/app/page.tsx`: The Single-Page Configuration UI where domain experts input their Target Persona and prompt instructions.
- `builder-ui/playwright.config.ts`: The Chromium testing engine configuration parameters.
- `builder-ui/tests/deploy.spec.ts`: The Playwright Automation script that physically clicks through the Builder UI and intercepts the PostgreSQL save to verify the React layout hydrates mathematically.

## Domain: Orchestrator Middleware (API)
- `orchestrator/src/server.ts`: The raw Node.js daemon boot sequence. Initializes `dotenv` to safely boot the Prisma client.
- `orchestrator/src/app.ts`: The Express.js Router. Contains the Zod firewall, the 15-minute IP Rate Limiter, and the atomic sequence that executes `prisma.tenantBusiness.create` prior to initiating cloud deployment.
- `orchestrator/src/schemas/agent-manifest.ts`: The strict Zod typing contract universally shared across the mono-repo.
- `orchestrator/src/core/plugin-manager.ts`: The middleware parser that dynamically executes sequential sandbox functions using `structuredClone()` to preserve context immutability.

## Domain: Physical Deployment Drivers
- `orchestrator/src/services/deploy.service.ts`: The physical cloning engine. Detects if a `VERCEL_API_TOKEN` is present to push the `master-template` directly to the Edge cloud, gracefully falling back to local `fs.cpSync` folder creation.
- `orchestrator/src/services/openclaw.service.ts`: The Docker API bridge. Imports `dockerode` to physically command the local Host Daemon to spin up an isolated `python:3.10-slim` reverse-proxy container upon agent provisioning to guarantee scale-to-zero memory isolation.

## Domain: Core Infrastructure
- `orchestrator/docker-compose.yml`: The hardware mapping that locally spins up the PostgreSQL 15 database instance on port 5432.
- `orchestrator/prisma/schema.prisma`: The relational database mapping establishing strict multi-tenancy constraints across `PlatformUser` and `TenantBusiness`.

## Domain: End-User Application (Master Template)
- `master-template/src/app/page.tsx`: The dynamically generated Client Chat interface powered by the Vercel `useChat` streaming hook.
- `master-template/src/app/api/chat/route.ts`: The Edge Execution Proxy. Receives the End-User chat input and actively authenticates it against the `NEXT_PUBLIC_OPENCLAW_INSTANCE_ID` before passing the prompt matrix directly to the specific dynamically generated Docker environment.
