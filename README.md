# vh-adlc website

This repository builds and deploys the [vh-adlc website](https://vh-adlc.vhco.pro/). Edit the public guides in the [vh-adlc product repository](https://github.com/michielvha/vh-adlc/tree/main/docs). A docs update there dispatches the website workflow. Website changes deploy from this repository's `main` branch.

## Run locally

Run `bun install --frozen-lockfile`, then point the build at the docs in a local vh-adlc checkout.

```sh
VH_ADLC_DOCS_DIR=/absolute/path/to/vh-adlc/docs bun run dev
```

Run `VH_ADLC_DOCS_DIR=/absolute/path/to/vh-adlc/docs bun run verify` after installing Chromium and Firefox with `bunx playwright install chromium firefox`.

The site workflow records the exact product commit it reads. The deployment builds from that same commit after the browser checks pass.

## Deployment setup

Configure `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_SITE_URL` in the website repository's `cloudflare-static-production` environment. In the product repository, set `DOCS_SYNC_APP_CLIENT_ID` and `DOCS_SYNC_APP_PRIVATE_KEY` for a GitHub App installed on the website repository with Actions write access. Set the repository variable `SITE_DEPLOY_ENABLED` to `true` after the Cloudflare credentials are in place. Verify a docs dispatch and the Cloudflare smoke check before removing the old publisher from the product repository.
