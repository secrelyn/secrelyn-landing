// Source of .github/workflows/cloudflare-static.yml. Do not edit generated YAML.
package ci

cloudflareWorkflow: {
	name: "cloudflare static"
	on: workflow_dispatch: inputs: mode: {
		description: "Upload a preview version or promote the checked build"
		type:        "choice"
		required:    true
		default:     "preview"
		options:     ["preview", "production"]
	}
	permissions: contents: "read"
	concurrency: {
		group:                "cloudflare-static"
		"cancel-in-progress": false
	}
	jobs: {
		build: {
			if:                "github.ref == 'refs/heads/main'"
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": 15
			steps: [
				{
					name: "Require approval and deployment configuration"
					env: {
						DEPLOY_ENABLED: "${{ vars.CLOUDFLARE_DEPLOY_ENABLED }}"
						MODE:           "${{ inputs.mode }}"
						PRODUCTION_URL: "${{ vars.CLOUDFLARE_SITE_URL }}"
					}
					run: """
						set -euo pipefail
						[[ "$DEPLOY_ENABLED" == true ]] || { echo "Deployment is disabled until the approved site is ready" >&2; exit 1; }
						[[ "$MODE" == preview || "$MODE" == production ]] || exit 1
						if [[ "$MODE" == production && -z "$PRODUCTION_URL" ]]; then
						  echo "Production requires the approved CLOUDFLARE_SITE_URL" >&2
						  exit 1
						fi
						"""
				},
				{uses: "actions/checkout@\(_actions.checkout.sha)", with: "persist-credentials": false},
				{uses: "jdx/mise-action@\(_actions.mise.sha)", with: version: "2026.11.14"},
				{name: "The workflows match ci/cue", run: "mise run ci:check"},
				{name: "Format, lint, types, tests, build", run: "mise run ci"},
				{
					name: "Build and check the exact requested site mode"
					env: {
						MODE:           "${{ inputs.mode }}"
						PRODUCTION_URL: "${{ vars.CLOUDFLARE_SITE_URL }}"
					}
					run: """
						set -euo pipefail
						if [[ "$MODE" == production ]]; then
						  export SITE_URL="$PRODUCTION_URL"
						else
						  unset SITE_URL
						fi
						mise exec -- pnpm run build
						mise exec -- pnpm run check
						"""
				},
				{
					name: "Upload checked static artifact"
					uses: "actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9"
					with: {
						name:                "static-site-${{ github.sha }}"
						path:                "build/site"
						"if-no-files-found": "error"
						"retention-days":    7
					}
				},
			]
		}
		deploy: {
			needs: "build"
			if:    "github.ref == 'refs/heads/main'"
			permissions: actions: "read"
			uses: "pyrlyn/ci/.github/workflows/cloudflare-static.yml@cc00b38f204943e2aaff146b58edff2a9ddea223"
			with: {
				worker_name: "${{ vars.CLOUDFLARE_WORKER_NAME }}"
				account_id:  "${{ vars.CLOUDFLARE_ACCOUNT_ID }}"
				mode:        "${{ inputs.mode }}"
			}
			secrets: cloudflare_api_token: "${{ secrets.CLOUDFLARE_STATIC_API_TOKEN }}"
		}
	}
}
