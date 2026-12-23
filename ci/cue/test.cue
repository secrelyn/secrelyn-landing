// Source of .github/workflows/test.yml. Run `mise run ci:gen` after a change; never edit the YAML.
package ci

// Actions are pinned to commits. The tag is what the commit was when it was pinned.
_actions: {
	checkout: {sha: "3d3c42e5aac5ba805825da76410c181273ba90b1", tag: "v7.0.1"}
	mise: {sha: "3277a0f272901982804abc53abd93520db809be4", tag: "v5.4.0"}
}

workflow: {
	name: "test"
	on: {
		push: branches: ["main"]
		pull_request: null
	}
	permissions: contents: "read"
	concurrency: {
		group:                "${{ github.workflow }}-${{ github.ref }}"
		"cancel-in-progress": true
	}
	jobs: test: {
		// A standard runner: free for public repositories, and it has Google Chrome for the browser tests.
		"runs-on":         "ubuntu-latest"
		"timeout-minutes": 15
		steps: [
			{uses: "actions/checkout@\(_actions.checkout.sha)", with: "persist-credentials": false},
			{uses: "jdx/mise-action@\(_actions.mise.sha)", with: version: "2026.11.14"},
			{name: "The workflow matches ci/cue", run: "mise run ci:check"},
			{name: "Format, lint, types, tests, build", run: "mise run ci"},
		]
	}
}
