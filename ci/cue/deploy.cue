package ci

deploy: {
 name: "deploy"
 on: workflow_dispatch: inputs: deploy: {
  description: "Deploy the checked artifact to Cloudflare Pages (false = build only)"
  type: "boolean"
  required: true
  default: false
 }
 permissions: contents: "read"
 concurrency: {
  group: "secrelyn-pages-deploy"
  "cancel-in-progress": false
 }
 jobs: {
  build: {
   if: "github.ref == 'refs/heads/main'"
   "runs-on": "ubuntu-latest"
   "timeout-minutes": 20
   steps: [
    {uses: "actions/checkout@\(_actions.checkout.sha)", with: "persist-credentials": false},
    {uses: "jdx/mise-action@\(_actions.mise.sha)", with: version: "2026.11.14"},
    {name: "Check source and build", run: "mise run ci:check\nmise run ci\nSITE_URL=https://secrelyn.app mise exec -- pnpm run build\nSITE_URL=https://secrelyn.app mise exec -- pnpm run check"},
    {name: "Upload checked static artifact", uses: "actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02", with: {name: "static-site-${{ github.sha }}", path: "build/site", "if-no-files-found": "error"}},
   ]
  }
  deploy: {
   if: "github.ref == 'refs/heads/main' && inputs.deploy == true"
   needs: ["build"]
   "runs-on": "ubuntu-latest"
   "timeout-minutes": 15
   permissions: actions: "read"
   steps: [
    {name: "Download checked static artifact", uses: "actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333", with: {name: "static-site-${{ github.sha }}", path: "site"}},
    {name: "Set up Node", uses: "actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce", with: "node-version": "22"},
    {name: "Install pinned Wrangler", run: "npm install --prefix \"$RUNNER_TEMP/pages-tools\" --ignore-scripts --no-audit --no-fund --save-exact wrangler@4.177.0"},
    {
     name: "Deploy checked artifact to Pages"
     env: {
      CLOUDFLARE_ACCOUNT_ID: "${{ vars.CLOUDFLARE_ACCOUNT_ID }}"
      CLOUDFLARE_API_TOKEN: "${{ secrets.CLOUDFLARE_STATIC_API_TOKEN }}"
      WRANGLER_SEND_METRICS: "false"
     }
     run: #"""
     set -euo pipefail
     [[ -n "$CLOUDFLARE_ACCOUNT_ID" && -n "$CLOUDFLARE_API_TOKEN" ]] || { echo "Configure the dedicated Pages deployment credentials first." >&2; exit 1; }
     test -f site/index.html
     "$RUNNER_TEMP/pages-tools/node_modules/.bin/wrangler" pages deploy site --project-name secrelyn-landing --branch main
     """#
    },
   ]
  }
 }
}
