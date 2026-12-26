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

---

## Learner guide: clone, run, debug, change, push, review, deploy and maintain

This section is a complete, beginner-friendly walkthrough for learning from this repository and for making your own changes safely. It covers cloning, running the app, debugging, branches, committing and pushing code, pull requests, adding frontend and backend features, managing dependencies, creating a CI/CD pipeline with GitHub Actions, deploying, maintaining the project, and troubleshooting common problems.

> **Golden rule:** never work directly on `main` for a real change. Create a branch, make a small change, test it, push the branch, and merge it through a pull request (PR). Small, tested changes are easier to review and easier to undo.

### Before you start

Install these tools first:

| Tool | Why you need it | Check it works |
| --- | --- | --- |
| [Git](https://git-scm.com/downloads) | Clone, branch, commit and push code | `git --version` |
| [Node.js](https://nodejs.org/) 20 or newer (LTS) | Runs the API and the Angular tooling; npm is included | `node --version` and `npm --version` |
| A code editor such as [VS Code](https://code.visualstudio.com/) | Edit and debug code | Open the cloned folder in it |
| A [GitHub](https://github.com/) account | Push branches and open pull requests | Sign in at github.com |

Set your Git identity once (use the name and email linked to your GitHub account):

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 1. Clone the repository

**Option A — clone directly** (best if you only want to run and study the code, or you have write access):

```bash
git clone https://github.com/shbzlefty/enterprise-fullstack-showcase.git
cd enterprise-fullstack-showcase
git status
```

**Option B — fork first** (best if you do not have write access and want to propose changes): click **Fork** on the GitHub repository page, then clone *your* fork and add the original as `upstream` so you can keep it up to date:

```bash
git clone https://github.com/<your-username>/enterprise-fullstack-showcase.git
cd enterprise-fullstack-showcase
git remote add upstream https://github.com/shbzlefty/enterprise-fullstack-showcase.git
git remote -v
```

SSH cloning also works if you have added an SSH key to GitHub: `git clone git@github.com:shbzlefty/enterprise-fullstack-showcase.git`.

To get the latest code later:

```bash
git switch main
git pull
```

### 2. Install dependencies and run the app

The API (`apps/api`) uses only the Node.js standard library, so it needs **no install step**. The Angular frontend (`apps/web`) does:

```bash
cd apps/web
npm install
cd ../..
```

Run the two apps in **two separate terminals**, both from the repository root:

```bash
# Terminal 1 — backend API on http://localhost:3000
npm run dev:api

# Terminal 2 — frontend on http://localhost:4200
npm run dev:web
```

Then open <http://localhost:4200> in your browser. Verify the API on its own:

```bash
curl http://localhost:3000/api/health
curl "http://localhost:3000/api/projects?page=1&pageSize=5"
```

Stop either app with `Ctrl + C` in its terminal. Useful variations:

```bash
npm test            # run the API test suite (Node's built-in test runner)
npm run build:web   # production frontend build into apps/web/dist/web
npm run start:api   # run the API without the file watcher
```

The API reads three environment variables: `PORT` (default `3000`), `HOST` (default `127.0.0.1`) and `CORS_ORIGIN` (default `http://localhost:4200`). Example on macOS/Linux:

```bash
PORT=3001 CORS_ORIGIN=http://localhost:4200 npm run dev:api
```

On Windows PowerShell:

```powershell
$env:PORT = 3001; npm run dev:api
```

### 3. Debug problems systematically

Work from the smallest piece outwards instead of guessing:

1. **Reproduce it.** Note the exact steps, URL and error message. Check whether it happens every time.
2. **Isolate frontend vs backend.** Call the API directly with `curl` (above). If `curl` fails, debug the API; if `curl` works but the page fails, debug the frontend.
3. **Read the first error**, not the last one. Later errors are often caused by the first.
4. **Frontend:** open browser DevTools (`F12`). The **Console** tab shows JavaScript errors; the **Network** tab shows each API request, its status code and its response. Set breakpoints in the **Sources** tab — Angular dev builds include source maps, so you can step through the original TypeScript.
5. **Backend:** add temporary `console.log` statements, or use the inspector:

   ```bash
   npm run debug:api
   ```

   Then open `chrome://inspect` in Chrome and click **inspect**, or attach VS Code with a `.vscode/launch.json` like this:

   ```json
   {
     "version": "0.2.0",
     "configurations": [
       {
         "type": "node",
         "request": "launch",
         "name": "Debug API",
         "program": "${workspaceFolder}/apps/api/src/server.js",
         "console": "integratedTerminal",
         "env": { "PORT": "3000" }
       }
     ]
   }
   ```

6. **Run one test file** while fixing a failure, then the whole suite: `node --test apps/api/test/` followed by `npm test`.
7. **Check what you changed:** `git diff` shows uncommitted changes; `git stash` temporarily shelves them so you can test whether the bug existed before your change (`git stash pop` restores them).
8. Remove temporary logging before you commit.

### 4. Create and manage branches

A branch is a safe workspace for one change. Name it by type and topic, for example `feat/project-export`, `fix/cors-origin`, `docs/readme-guide` or `chore/update-angular`.

```bash
git switch main
git pull                          # start from the latest main
git switch -c feat/my-feature     # create and switch to a new branch
git branch                        # list branches (* = current)
git switch main                   # switch back at any time
```

Keep your branch up to date with `main` while you work:

```bash
git fetch origin
git rebase origin/main           # replay your commits on top of latest main
# or, if you prefer a merge commit: git merge origin/main
```

If you forked, update from the original repository with `git fetch upstream` and `git rebase upstream/main`. Delete a branch after it is merged: `git branch -d feat/my-feature`.

### 5. Commit and push your code

```bash
git status                        # what changed?
git diff                          # review the exact changes before staging
git add apps/api/src/modules/projects   # stage specific paths (preferred)
# or stage everything you have reviewed: git add .
git commit -m "feat(api): add project export endpoint"
git push -u origin feat/my-feature      # first push sets the upstream branch
git push                                # later pushes on the same branch
```

Good habits:

- Write clear commit messages. A common pattern is `type(scope): summary`, where type is `feat`, `fix`, `docs`, `test`, `refactor` or `chore`.
- Commit small, working steps rather than one huge change.
- Run `npm test` and `npm run build:web` **before** pushing, so CI does not surprise you.
- Never commit secrets (passwords, tokens, API keys), `.env` files with real values, or `node_modules`. If a secret is ever pushed, revoke/rotate it immediately — deleting the commit is not enough.
- If `git push` is rejected because the remote branch moved, integrate first with `git pull --rebase`, resolve any conflicts, then push again.
- Avoid `git push --force`. If you rebased your *own* feature branch and must update it, use the safer `git push --force-with-lease`. Never force-push `main`.

### 6. Open a pull request (PR)

1. Push your branch (step 5). GitHub will show a **Compare & pull request** banner on the repository page — or go to **Pull requests → New pull request** and choose base `main` ← compare `feat/my-feature`.
2. Give it a clear title and describe **what** changed, **why**, and **how you tested it**. A simple template:

   ```markdown
   ## What
   Adds a project export endpoint and a download button.

   ## Why
   Learners asked for a way to save the sample data.

   ## How to test
   - `npm test`
   - `curl http://localhost:3000/api/projects/export`
   - Open http://localhost:4200/projects and click Export
   ```

3. Wait for the **CI** check to pass (see step 10). If it fails, open the failed job, read the first error, fix it locally, commit and push — the PR updates automatically.
4. Respond to review comments with new commits on the same branch; do not open a second PR for fixes.
5. Merge when approved and green (squash merging keeps `main` history tidy), then delete the branch. Locally, run `git switch main && git pull` to get the merged code.

### 7. Add a backend feature (API)

Follow the existing module pattern — copy the structure and file naming of an existing module under `apps/api/src/modules/` (for example `projects`) rather than inventing a new style:

1. Create `apps/api/src/modules/<your-feature>/` with the same layers as the existing modules: **routes/controller** (parse the request, send the response), **service** (business rules) and **repository** (data access). Keep business logic out of the controller.
2. Register the new module's handler in the composition root, `apps/api/src/app.js`, alongside the existing handlers.
3. Validate all input (types, ranges, required fields) and return consistent JSON errors with correct status codes (`400` for bad input, `404` for not found, `201` for created).
4. Remember the demo data is **in memory**: it resets whenever the API restarts. A production version would swap the repository implementation for PostgreSQL without changing the service layer.
5. Add tests in `apps/api/test/` covering the happy path and the main error cases.
6. Verify manually, then run the suite:

   ```bash
   npm run dev:api
   curl http://localhost:3000/api/<your-feature>
   npm test
   ```

7. Document the new endpoint in the API table in this README in the same PR.

### 8. Add a frontend feature (Angular)

1. Create a standalone component under `apps/web/src/app/features/<your-feature>/`, following an existing feature's structure.
2. Add a lazy-loaded route for it in `apps/web/src/app/app.routes.ts` and a navigation link if it should be discoverable.
3. Talk to the API through the service layer in `apps/web/src/app/core/api/` (extend `project-api.service.ts` or add a sibling service) — components should not build URLs or call `fetch`/`HttpClient` directly. Put shared TypeScript types in `apps/web/src/app/core/models/` and reusable UI in `apps/web/src/app/shared/`.
4. Handle the three states every screen needs: **loading**, **error** (with a retry where sensible) and **empty**. Add labels/`aria-label`s so the UI stays accessible.
5. Verify:

   ```bash
   npm run dev:web     # check the page at http://localhost:4200
   npm run build:web   # production build must succeed before you push
   ```

### 9. Manage dependencies

- **Where they live:** only the frontend has dependencies (`apps/web/package.json`). The root `package.json` just holds convenience scripts, and the API intentionally has zero dependencies — keep it that way unless there is a strong reason.
- **Add/remove** (run inside `apps/web`):

  ```bash
  cd apps/web
  npm install <package>          # runtime dependency
  npm install -D <package>       # dev-only dependency (types, tooling)
  npm uninstall <package>
  ```

- **Commit `package.json` and `package-lock.json` together**, in the same commit, and never edit the lockfile by hand. CI uses `npm ci`, which fails if the two are out of sync — that failure means someone forgot to commit the lockfile.
- **Check for updates and vulnerabilities:**

  ```bash
  npm outdated
  npm audit
  npm update                     # safe minor/patch updates within semver ranges
  ```

  Treat `npm audit fix --force` and major-version upgrades as their own branch + PR: read the changelog, update, then run `npm test` and `npm run build:web`.
- Prefer well-maintained packages, and ask whether the standard library or existing code already solves the problem before adding a new dependency.

### 10. CI/CD pipeline with GitHub Actions

**CI (continuous integration) already exists** in this repository at `.github/workflows/ci.yml`. It runs on every push to `main` and every pull request targeting `main`, and it: checks out the code, installs Node.js 20 with npm caching, runs `npm ci` in `apps/web`, runs `npm test`, and runs `npm run build:web`. A red CI check means the change is not ready to merge.

**To create this pipeline from scratch** (for example in your fork or a new project):

1. Create the file `.github/workflows/ci.yml` locally, or on GitHub go to **Actions → New workflow → set up a workflow yourself**.
2. Paste the workflow below — it matches this repository's pipeline:

   ```yaml
   name: CI

   on:
     push:
       branches: [main]
     pull_request:
       branches: [main]

   jobs:
     verify:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 20
             cache: npm
             cache-dependency-path: apps/web/package-lock.json
         - name: Install frontend dependencies
           working-directory: apps/web
           run: npm ci
         - name: Test API
           run: npm test
         - name: Build frontend
           run: npm run build:web
   ```

3. Commit and push it on a branch, open a PR, and watch the run under the **Actions** tab. Click a failed job to read its logs; reproduce the same commands locally to fix it.
4. Protect `main`: **Settings → Branches → Add branch protection rule** for `main`, require a pull request and require the CI status check to pass before merging. (Repository settings need admin access.)

**CD (continuous deployment)** is the next step: a separate workflow that deploys only after CI passes on `main`. Keep deploy credentials in **Settings → Secrets and variables → Actions** and reference them as `${{ secrets.NAME }}` — never hard-code tokens in YAML. A skeleton:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production        # enables approval + environment secrets
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: apps/web/package-lock.json
      - run: npm ci
        working-directory: apps/web
      - run: npm test
      - run: npm run build:web
      # Replace this placeholder with your host's deploy command/action,
      # using secrets for credentials, e.g.:
      # - run: ./deploy.sh
      #   env:
      #     DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
```

### 11. Deploy the app

There is currently **no hosting configuration or deploy workflow in this repository** — the steps below describe how to deploy it to a host of your choice. Deploy the API first, then the frontend.

**Backend (any Node.js host — a VM, container platform or PaaS):**

- Start command: `npm run start:api` (equivalently `node apps/api/src/server.js`).
- Environment: set `HOST=0.0.0.0`, let the host provide `PORT`, and set `CORS_ORIGIN` to your frontend's exact origin, e.g. `https://your-frontend.example.com`.
- Health check path: `/api/health`.
- Know the limits: sample data is in memory and resets on restart/redeploy. Before calling anything production, add a real database (e.g. PostgreSQL), authentication, HTTPS, rate limiting and structured logging.

**Frontend (any static host or CDN):**

1. Point the app at the deployed API: change `baseUrl` in `apps/web/src/app/core/api/project-api.service.ts` from `http://127.0.0.1:3000/api` to your API's public URL, e.g. `https://your-api.example.com/api`.
2. Build: `npm run build:web` and publish the `apps/web/dist/web` folder.
3. Configure an SPA fallback so unknown paths rewrite to `index.html`; otherwise refreshing on `/projects` returns a 404 from the static host.
4. Serve over HTTPS and set the API's `CORS_ORIGIN` to this frontend origin (step above).

**Smoke-test every deploy:** `curl https://your-api.example.com/api/health`, then open the frontend, load each route, and check the browser console for errors. **Rollback** by redeploying the previous known-good commit or release tag.

### 12. Maintain the project

- **Weekly/monthly:** `git pull`, then in `apps/web` run `npm outdated` and `npm audit`; apply updates on a `chore/` branch with tests and a build before merging. Consider adding Dependabot (`.github/dependabot.yml`) to automate update PRs.
- **Stay current:** use a supported Node.js LTS and keep Angular on a supported major version; do framework upgrades as dedicated PRs, not mixed with features.
- **Quality gates:** keep CI required on `main`, add tests with every feature/fix, and update this README in the same PR whenever behaviour, commands or endpoints change.
- **Releases:** tag meaningful versions and push the tag, e.g. `git tag -a v1.1.0 -m "v1.1.0" && git push origin v1.1.0`, and summarise changes in the GitHub Release notes.
- **Housekeeping:** triage issues, close stale branches, review who has write access, and rotate any secret that may have been exposed.

### 13. Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `git` / `node` / `npm`: command not found | Tool not installed, or terminal opened before installing. Install it, open a fresh terminal, re-check `--version`. |
| `EADDRINUSE` / port already in use | Another process (often an earlier dev server) holds 3000/4200. Stop it with `Ctrl + C`, or run on another port: `PORT=3001 npm run dev:api`. Find the process with `lsof -i :3000` (macOS/Linux) or `netstat -ano \| findstr :3000` (Windows). |
| Page loads but shows no data / API errors | API not running. Start `npm run dev:api` and verify `curl http://localhost:3000/api/health`. |
| Browser console shows a CORS error | The API's `CORS_ORIGIN` does not match the frontend origin exactly (scheme + host + port). Set it and restart the API. |
| `npm ci` fails in CI about the lockfile | `package.json` and `package-lock.json` are out of sync. Run `npm install` in `apps/web` and commit both files. |
| Angular build fails | Read the **first** error (often a TypeScript type error with file/line). Fix it, then re-run `npm run build:web`. Deleting `apps/web/node_modules` and re-running `npm install` fixes corrupted installs. |
| Tests pass locally but fail in CI | Check the CI log's Node version and first error; reproduce with a clean install (`npm ci` in `apps/web`) and `npm test` from the repository root. |
| `git push` rejected (non-fast-forward) | The remote branch has commits you do not have. Run `git pull --rebase`, resolve conflicts if any, then push again. |
| Merge conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) | Both sides changed the same lines. Edit each file to the correct combined result, remove the markers, `git add` the file, and continue (`git rebase --continue` or commit the merge). Run tests afterwards. |
| Data disappeared after restarting the API | Expected: sample data is held in memory by design. |
| Refreshing a frontend route 404s after deploy | The static host lacks the SPA fallback rewrite to `index.html` (see Deploy). |
| PowerShell mangles `curl` or env vars | Use `curl.exe` for real curl, and set variables with `$env:PORT = 3001` before the command. |

### Learner checklist

- [ ] Clone (or fork and clone) the repository and run both apps locally.
- [ ] Break something on purpose, find it with DevTools/`curl`, and fix it.
- [ ] Create a `feat/` branch, add a small backend endpoint with a test, and a frontend page that uses it.
- [ ] Commit with a clear message, push the branch, and open a PR with testing notes.
- [ ] Watch CI run on your PR; if it fails, read the log and fix it.
- [ ] Add and remove a frontend dependency, committing `package.json` and `package-lock.json` together.
- [ ] In your fork, recreate `.github/workflows/ci.yml` from the snippet above and make it pass.
- [ ] Deploy the API and frontend to hosts of your choice, set `CORS_ORIGIN`/`baseUrl`, and smoke-test both.
