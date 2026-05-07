# inspiration_app

Per-project inspiration feed at `inspiration.jesselab.space/<slug>`. Content is sent via Telegram, routed by an agent on `jesse-prod`, and committed back to this repo as static HTML — see [Jesse-vdR/inspiration_app#1](https://github.com/Jesse-vdR/inspiration_app/issues/1) for the full epic.

V1 of this repo is the deploy skeleton + page format. The agent runner and Telegram intake land in subsequent tickets.

## Repo layout

- `index.html`, `app.js`, `style.css`, `manifest.json`, `sw.js`, `icon-*.png` — apex landing page.
- `projects/<slug>/index.html` — one folder per project. Newest entries at the top of the feed.
- `projects/<slug>/media/<filename>` — media co-located with the page that references it.
- `projects/_template/index.html` — copied by the agent runner on first intake to a new slug. Replace `__SLUG__` with the actual slug.
- `projects/example/` — committed example so the deploy pipeline always has something to render.
- `assets/style.css` — shared CSS for project pages (apex `style.css` is separate).

## URL structure

nginx rewrites `/<slug>` → `/projects/<slug>/index.html`, so `https://inspiration.jesselab.space/example` serves `projects/example/index.html`. Apex assets at root URLs still work because the rewrite is last in the `try_files` chain.

## Project lifecycle

- **Creation:** first intake to a new slug auto-creates `projects/<slug>/` from `_template`. No manual `/newproject lamp` command — Telegram caption-prefix routing is enough.
- **Renaming / archiving:** out of scope for V1. Manual `git mv` if needed.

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
