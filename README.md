# Enterprise Full-Stack Showcase

By **Shahbaaz Khan** — Senior Full-Stack Developer based in Pune, India.

A highly modular **Angular + Node.js** demo application ("Enterprise Delivery Hub") plus a summary of my enterprise engineering focus. My production work is delivered in private enterprise repositories, so no proprietary or client code is published here. All projects shown by the app are **clearly labelled sample data** held in memory — this is a demo, not a production system.

## Features

- **Dashboard** (`/`): project totals by status, domains, and recent projects, loaded from the API.
- **Projects** (`/projects`): search by name/domain/owner/stack, filter by status, and create a sample project.
- **REST API**: health check, project list with `search`/`domain`/`status` filters, summary, and create/read/update/delete for projects.
- **Validation**: required fields, allowed statuses, length limits, stack de-duplication, JSON body and size checks, consistent `{ data }` / `{ error }` responses.
- **Modular architecture**: Angular feature folders with lazy-loaded routes, a core API service and models, and shared components; Node API split into config, HTTP utilities, and per-feature controller → service → repository layers.
- **Tests**: Node's built-in test runner covers the project service (create defaults, validation, filtering, update, summary, delete).

### Honest limitations

- Data is **in-memory only** and resets when the API restarts. There is no database, authentication, or authorisation in this demo.
- The API intentionally uses **only Node.js built-ins** (no Express/NestJS) so it runs without installing anything. In production I typically build services with NestJS and PostgreSQL; the repository layer here is the seam where a PostgreSQL implementation would slot in.

## Project structure

```text
apps/
  api/                              Node.js API (no runtime dependencies)
    src/
      server.js                     Entry point: config + listen + graceful shutdown
      app.js                        Composition root: wires modules, health route, error handling
      config/env.js                 Validated environment configuration
      http/http-utils.js            JSON responses, CORS, body parsing
      modules/projects/
        project.controller.js       HTTP routes for /api/projects
        project.service.js          Business rules and validation
        project.repository.js       In-memory data access (swap for PostgreSQL)
    test/project.service.test.js    Service tests (node:test)
  web/                              Angular 18 app (standalone components)
    src/
      main.ts                       Bootstrap: router + HttpClient providers
      styles.css                    Global styles
      app/
        app.component.ts            Shell: header navigation + router outlet
        app.routes.ts               Lazy-loaded feature routes
        core/models/                Shared TypeScript models
        core/api/                   ProjectApiService — single API gateway
        shared/components/          Reusable UI (stat card)
        features/dashboard/         Dashboard feature
        features/projects/          Projects feature (search/filter/create)
```

## Run it

Prerequisites: **Node.js 20+** and npm. Check with `node --version`.

### 1. Start the API (terminal 1)

```bash
git clone https://github.com/shbzlefty/enterprise-fullstack-showcase.git
cd enterprise-fullstack-showcase
npm run start:api
```

The API listens on `http://127.0.0.1:3000`. Verify it:

```bash
curl http://127.0.0.1:3000/api/health
curl http://127.0.0.1:3000/api/projects
curl "http://127.0.0.1:3000/api/projects?status=active&search=angular"
curl http://127.0.0.1:3000/api/projects/summary
```

Create a sample project:

```bash
curl -X POST http://127.0.0.1:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Sample Portal","domain":"Banking","status":"active","stack":["Angular","Node.js"]}'
```

Optional API environment variables: `PORT` (default `3000`), `HOST` (default `127.0.0.1`), `CORS_ORIGIN` (default `http://localhost:4200`), `NODE_ENV`.

### 2. Start the Angular app (terminal 2)

```bash
cd enterprise-fullstack-showcase/apps/web
npm install
npm start
```

Open `http://localhost:4200`. The web app calls the API at `http://127.0.0.1:3000/api` (set in `apps/web/src/app/core/api/project-api.service.ts`). If the dashboard shows "Could not reach the API", start the API first and reload.

### Build the web app

```bash
npm run build:web
```

Output is written to `apps/web/dist/web`.

## Test it

```bash
npm test
```

This runs the API service tests with Node's built-in test runner (`node --test apps/api/test/`). No test dependencies need installing.

## Debug it

- **API breakpoints**: run `npm run debug:api`, then attach your editor's Node debugger to the inspector port it prints (default `9229`), or open `chrome://inspect` in Chrome. Set breakpoints in `apps/api/src/modules/projects/project.service.js` or the controller.
- **API requests**: use the `curl` examples above; errors return JSON such as `{ "error": { "message": "Project not found" } }` with a matching HTTP status.
- **Web app**: `npm start` in `apps/web` serves a development build with source maps. Use browser DevTools breakpoints in the TypeScript sources, and check the Network tab for calls to `127.0.0.1:3000`.
- **Port already in use**: start the API on another port, e.g. `PORT=3001 npm run start:api`, and update `baseUrl` in `project-api.service.ts` to match. For the web app, `npm start -- --port 4201` (also update `CORS_ORIGIN` for the API).
- **CORS errors**: make sure the web origin matches `CORS_ORIGIN` (default `http://localhost:4200`; note `127.0.0.1:4200` is a different origin).

## Maintain / extend it

- **Add an API feature**: create `apps/api/src/modules/<feature>/` with a repository (data), service (rules/validation) and controller (routes returning `true` when handled), then register the controller in the `handlers` list in `apps/api/src/app.js`. Add tests beside `apps/api/test/`.
- **Add a web feature**: create `apps/web/src/app/features/<feature>/` as a standalone component, add a lazy route in `app.routes.ts`, and call the API only through a service in `core/api/` with models in `core/models/`. Put reusable UI in `shared/components/`.
- **Persist data**: implement the same interface as `ProjectRepository` (`findAll`, `findById`, `create`, `update`, `remove`) against PostgreSQL and inject it in `app.js`; services and controllers do not change.
- **Dependencies**: update Angular packages together (`apps/web/package.json`) and re-run `npm run build:web`; the API has no dependencies to update. Keep Node on a supported LTS (20+).
- **Before committing**: run `npm test` and `npm run build:web`.

## Dependencies

| Area | Dependencies |
| --- | --- |
| API runtime | None — Node.js 20+ built-ins only (`node:http`, `node:test`, `node:assert`) |
| Web runtime | Angular 18 (`@angular/common`, `compiler`, `core`, `forms`, `platform-browser`, `router`), RxJS 7.8, tslib, zone.js |
| Web build (dev) | `@angular/cli` 18, `@angular-devkit/build-angular` 18, `@angular/compiler-cli` 18, TypeScript 5.5 |

Exact version ranges are in `apps/web/package.json`; `apps/api/package.json` declares no dependencies.

## Experience

- **7+ years** building enterprise web applications
- Domains: **banking, healthcare, insurance and supply chain**
- Currently a Senior Full-Stack Developer at **TCS, Pune**
- Production systems maintained in private enterprise repositories

## Core stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular, TypeScript, React |
| Backend | Node.js, NestJS, Python, FastAPI |
| APIs & architecture | REST, GraphQL, microservices |
| Data | PostgreSQL, SQL, MongoDB |
| Delivery & cloud | Docker, CI/CD, AWS, Azure |

## Connect

- GitHub profile: [github.com/shbzlefty](https://github.com/shbzlefty)
- LinkedIn: [linkedin.com/in/shahbaaz-khan-02932a1aa](https://www.linkedin.com/in/shahbaaz-khan-02932a1aa)
- Email: [shbz.lefty@gmail.com](mailto:shbz.lefty@gmail.com)
