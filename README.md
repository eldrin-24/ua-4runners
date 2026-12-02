# UA 4Runners

A request system for the University of the Assumption 4Runners (utility staff).
Students and faculty send a request; a 4Runner presses **Accept** and **Done** on the board.

- Request page: `/`
- 4Runner board: `/board` (needs the board PIN; default **1963**)

## Board PIN
The board asks for a PIN before it shows requests, and the server checks it on every board action.
Change it with the `BOARD_PIN` environment variable:
- Vercel: **Settings → Environment Variables →** add `BOARD_PIN`, then redeploy.
- Laptop: `set BOARD_PIN=1234` before `node server.js` (or edit `start.bat`).

## Files
| Path | What it is |
|---|---|
| `public/` | The website: `index.html` (request page), `board.html` (4Runner board), `style.css`, `common.js`, logo and photo |
| `api/` | Vercel functions (the online backend) |
| `lib/` | Request logic and storage, shared by Vercel and the local server |
| `server.js`, `start.bat` | Run it on your own laptop |
| `vercel.json` | Vercel settings |

## Deploy to Vercel
1. Upload this folder to a GitHub repository (or run `npx vercel` inside it).
2. In Vercel: **Add New → Project →** import the repository → **Deploy**. No build settings needed.
3. In the project: **Storage → Create / Connect Database → Upstash (Redis)** → connect it to the project.
   Vercel adds the database keys for you.
4. **Deployments → Redeploy** so the keys take effect.

Without step 3 the site opens, but requests are not saved properly.

## Run on your laptop (optional)
Double-click `start.bat`, then open http://localhost:3000.
Phones on the same Wi-Fi can open the address shown in the window.
