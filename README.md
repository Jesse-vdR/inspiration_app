# inspiration_app

Per-project inspiration feed at `inspiration.jesselab.space/<slug>`. Content is sent via Telegram, routed by an agent on `jesse-prod`, and committed back to this repo as static HTML — see [Jesse-vdR/inspiration_app#1](https://github.com/Jesse-vdR/inspiration_app/issues/1) for the full epic.

V1 of this repo is just the deploy skeleton. The agent runner, page format, and Telegram intake land in subsequent tickets.

## Local dev

```bash
python -m http.server 8002
# open http://localhost:8002
```

No tooling; vanilla HTML/CSS/JS.

## Deploy

`git push origin main` → GitHub Actions → SSH → `scripts/deploy.sh` on `jesse-prod`. Live at `https://inspiration.jesselab.space/`.

Layout on the box:

- `/srv/web/inspiration/repo/` — full git tree (rsync target)
- `/srv/web/inspiration/site/` — what nginx serves (only public assets)
- `nginx/inspiration.jesselab.space.conf` → `/etc/nginx/sites-available/inspiration.jesselab.space`

TLS reuses the wildcard `*.jesselab.space` certificate already on `jesse-prod`.

## GH Actions secrets

| Name | Value |
|---|---|
| `SSH_PRIVATE_KEY` | private half of the deploy key (separate from `personal_web` and `personal_api`) |
| `SSH_HOST` | `84.235.161.26` |
| `SSH_USER` | `deploy` |

## Auth

`app.js` calls `https://api.jesselab.space/v1/me` with `credentials: 'include'`. The session cookie is shared via `.jesselab.space` so signing in on apex drops a cookie this site reads. Signed-out → redirect to apex sign-in. Locally: API at `:8000`, this at `:8002`.
