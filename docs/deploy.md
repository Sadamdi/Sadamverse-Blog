# Deploy

The site is built with Astro: `npm ci`, then `npm run build`. Everything to upload is in `dist/`.

## Automatic

The **Deploy** workflow in GitHub Actions (`.github/workflows/deploy.yml`) runs on every push to `main` (and by hand
from the Actions tab). It builds the site and uploads `dist/` over FTPS to both domains. Code and HTML are always sent,
HTML last. Media is sent only if it is not on the server yet: to replace an image, PDF or mp3 under the same name, upload
it by hand. Nothing is deleted on the server.

It never uploads `visits.json`, `stats-cache.json` or `music/tracks.js`. The live track list is curated on the server.

Hosting details are not in the repository. They are repository secrets (Settings > Secrets and variables > Actions):
`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `SITE_DOMAIN_MAIN` and `SITE_DOMAIN_ALT`. The source uses the placeholders
`__SITE_URL__` and `__SITE_ALT_URL__`, which the workflow fills in after the build. If the host refuses TLS, the
repository variable `FTP_PROTOCOL` overrides the protocol.

## Manual

Build, replace the two placeholders in `dist/`, and upload the contents of `dist/` to each domain's web root with the
host's file manager. Never upload `src/`, `node_modules/`, `tools/`, `docs/` or `.git`.
