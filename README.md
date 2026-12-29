# rcg-scramjet-server

A [Scramjet](https://github.com/MercuryWorkshop/scramjet) server for Rogels Cool Games. It only connects to the game sites listed in `src/allowlist.js`.

Links look like `https://YOUR-SERVER/go/www.y8.com/`.

## Put it on Northflank

1. Get a yes from Northflank support that this is allowed on the Sandbox plan.
2. Put this folder in a **public** GitHub repo named `rcg-scramjet-server`. It has to be public because the AGPL license requires sharing the source with visitors.
3. In Northflank, create a project on the **Sandbox** plan, then a **combined service** (build and deploy) from that repo.
4. Choose **Dockerfile** as the build type, with the path `/Dockerfile`.
5. Add port **8080**, protocol **HTTP**, and make it public.
6. If it asks for a health check, use HTTP, path `/health`, port 8080.
7. Deploy. Open `https://YOUR-ADDRESS/health`; it should say `{"ok":true}`.
8. Open `https://YOUR-ADDRESS/go/y8.com/` and try a game.
9. In the website repo, put the address in `SCRAMJET_URL` at the top of `game-server.js`. The Scramjet option then appears in Settings.

## If a game doesn't load

Open the browser's developer tools, find the domain that failed in the Console or Network tab, and add it to the `ALLOWED_HOSTS` environment variable, separated by commas:

    ALLOWED_HOSTS=example.com, example.net

Only add domains a game needs. Each one can be reached by anyone using the server.

## Good to know

- Accounts and saves from the Cloudflare Worker don't carry over.
- CAPTCHAs and some sign-ins may fail from a hosted server.

Based on [Scramjet-App](https://github.com/MercuryWorkshop/Scramjet-App) by Mercury Workshop. Licensed under AGPL-3.0; see `LICENSE`.
