# UA 4Runners

A request system for the University of the Assumption 4Runners (utility staff).
Students and faculty send a request; a 4Runner presses **Accept** and **Done** on the board.

- Request page: `/`
- 4Runner board: `/board` (needs the board PIN)

## Files
| Path | What it is |
|---|---|
| `public/` | The website: `index.html` (request page), `board.html` (4Runner board), `style.css`, `common.js`, logo, favicon and photo |
| `api/` | Vercel functions (the backend) |
| `lib/` | Request logic (`core.js`) and storage in Upstash Redis (`store.js`) |
| `vercel.json` | Vercel settings (static files from `public/`, functions in Singapore) |

## Setup on Vercel
1. Import this repository in Vercel and deploy. No build settings needed.
2. **Storage → Upstash (Redis)** → connect it to the project (prefix `KV`). The database keys are added for you.
3. **Settings → Environment Variables →** add `BOARD_PIN` with your own PIN.
4. **Deployments → ⋯ → Redeploy** after changing environment variables.

Every push to `main` deploys automatically.
