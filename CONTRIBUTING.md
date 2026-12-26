# Contributing

## Setup

You need [mise](https://mise.jdx.dev), which installs the versions of Node.js and Bun from
`mise.toml`. Node.js runs the package and the tests, Bun installs the dependencies. The versions
are pinned only in `mise.toml`: Node.js on the same major as the base image of the `Dockerfile`,
Bun on the version of the Bun image there.

```sh
mise install
mise run install         # bun install
mise run build           # compile src/ to dist/
mise run lint            # oxlint over src/ and test/
mise run lint:fix        # oxlint with --fix
mise run format          # Prettier over src/ and test/
mise run test            # all tests
mise run test:coverage   # all tests with coverage
```

`bun run lint:tools` checks the tool descriptions of the MCP server with
[mcp-tdqs](https://www.npmjs.com/package/mcp-tdqs). It starts `node dist/cli.js mcp`, so build
first. CI fails on its warnings.

CI also runs [qlty](https://docs.qlty.sh/cli/quickstart) with the plugins of `.qlty/qlty.toml`
(radarlint-js, trivy, gitleaks, trufflehog, hadolint, yamllint, markdownlint, shellcheck, shfmt,
oxc and prettier) and fails a pull request on new code smells against `main`. The
pre-commit hook (see [Git hooks](#git-hooks)) runs both locally; by hand:

```sh
qlty check --all
qlty smells --upstream origin/main
```

### Git hooks

Required tools: [mise](https://mise.jdx.dev) (also provides Bun),
[qlty](https://docs.qlty.sh/cli/quickstart) and [jq](https://jqlang.org/download/). Install the
hooks once per clone, before your first commit:

```sh
mise run hooks
```

It links every script from `.githooks/` into the hooks directory shared by all worktrees. Run it
again in the main checkout after a hook was added. Never
bypass the hooks with `--no-verify`. The hooks abort with an installation link if a tool is
missing, and with a hint if `node_modules` is missing (`mise run install`).

`pre-commit` runs the fast checks of CI:

- `bun run build`, `bun run lint` and `bun run lint:tools`
- `qlty check --all`
- `qlty smells --upstream origin/main`, failing on new code smells like CI
- `actionlint` and `zizmor --offline` in the versions of `mise.toml`, when the commit changes
  `.github/` or `mise.toml`
- an optional local extension: if `pre-commit.local` exists in the shared hooks directory and is
  executable, the hook runs it as well, and the commit fails if it fails

The tests are not part of the hooks: the live tests need credentials and call the real API.

## Tests

The CLI and MCP tests run the compiled `dist/cli.js`, so build before you run them.
One test file:

```sh
mise run build
bun run test test/unit/anton.test.ts
```

The unit tests in `test/unit/`, `test/client.test.ts` and `test/config-file.test.ts` run offline
with mocked HTTP. They alone must cover every line, branch and function of `src/` (except the
entry point `src/cli.ts`): `vitest.config.ts` requires 100 %, and Codecov requires 100 % for the
project and for the lines a pull request changes. Every new or changed line needs a unit test.
`mise run test:coverage` shows the coverage.

The live tests (`test/sdk.test.ts`, `test/integration.test.ts`, `test/mcp.test.ts` and
`test/cli.test.ts`) call the real anton.app API. Without `ANTON_LOGIN_CODE` Vitest skips them.

## The real API

The API of anton.app is not official and was found by reverse engineering. Its rate limits are
not known. Keep calls to what you need to check a change, and never run them in loops or
unattended.

The live tests are not read-only. They need a parent account whose group has a child named
`Test`. They pin and unpin blocks in that group for weeks in 2099, and before they start,
`test/global-setup.ts` removes every pin for a week in 2099 that an earlier run left behind. Run
them only with an account and a group meant for testing, and select the group with `ANTON_GROUP`:

```sh
ANTON_LOGIN_CODE=YOUR-CODE ANTON_GROUP=Test mise run test
```

The CLI tests run with a temporary home directory, so they don't touch your
`~/.config/anton`. They start from the session of the global login and don't log in themselves.

In CI, all runs share one test account. The `Queue` job of the Test workflow (boarding-gate) lets
one run use it at a time. The tests also run every Friday, to notice changes of the API. Pull
requests from forks get no credentials and run only the offline tests. The `docker` job builds
the image and runs it without network, so it never reaches anton.app.

On pull requests, the `changes` job of `.github/workflows/test.yml` decides whether the tests run
at all. When the code or the build starts to depend on another file, add it to that filter, or
the tests are skipped.

CodeQL (`.github/workflows/codeql.yml`) runs from the Test workflow, one analysis per language,
each only when its `codeql-<language>` filter matches. The `required` job covers it: a skipped
analysis passes, and an analysis fails on an open alert of severity `error` or of security
severity high or above. Fix such an alert, or dismiss a false positive on GitHub with its
reason (for example "used in tests"): a dismissed alert no longer blocks.

## Docker

```sh
mise run docker-build                # build dist/ and the image udondan/anton
mise run docker-register [profile]   # add it to a Docker MCP Toolkit profile (default: anton)
mise run docker                      # both
```

The local `udondan/anton:latest` takes the place of the public image, so the Docker MCP Toolkit
runs the local build. `docker pull udondan/anton` switches back. The image takes the compiled
`dist/` and does not compile TypeScript itself.

## Agent skill evals

`skills/anton/evals/evals.json` uses the placeholders `Lea`, `Luke` and `Skywalker` for the names
of children and of the group. `scripts/prepare-evals.sh` puts real names in for a run, and
`scripts/finalize-evals.sh` puts the placeholders back. Both read the names from
`ANTON_CHILD_LEA`, `ANTON_CHILD_LUKE` and `ANTON_SKILL_TEST_GROUP`. Always run
`finalize-evals.sh` before you commit, so no real names end up in the repository.

## Documentation

Keep these in step with the code, in the same change as the code:

- `README.md`: SDK methods, CLI commands and options, MCP tools, configuration.
- `SECURITY.md`: what is read and changed, where credentials and data are stored.
- `skills/anton/SKILL.md`: the CLI commands and how to use them.
- `DOCKERHUB.md`: the page of the image on Docker Hub (quick start, environment variables, MCP
  tools, CLI commands, tags). At most 25,000 bytes, and every link must be an absolute URL.
- `server.json` and `docker-mcp.yml`: the MCP server's entries for the MCP Registry and the
  Docker MCP Toolkit.

## Commits

Use [conventional commits](https://www.conventionalcommits.org):

- `feat:` and `fix:` only for changes to shipped code (`src/`) that add a feature or fix broken
  behavior.
- `build(deps):` for updates of runtime dependencies (`dependencies` in `package.json`, the base
  images of the `Dockerfile`).
- `chore:` for everything that is not shipped: tooling, CI, config, tests and dev dependencies
  (`chore(deps):`).
- `docs:` for documentation.

In `package.json`, use exact versions, without `^` or `~`.

Pull requests are squash merged with their title as the commit message, so the title must be a
conventional commit too. The Conventional PR Title workflow checks it.

## Releases

[release-please](https://github.com/googleapis/release-please) opens a release pull request from
the commits on `main` and keeps the versions in `server.json` in step. A release publishes the npm
package with provenance, the Docker image `udondan/anton` (signed with cosign) with its
description from `DOCKERHUB.md`, and the entry in the MCP Registry.

If a publish run fails, start the Publish workflow by hand on main with the tag of the release
(`gh workflow run publish.yml -f tag=v1.2.3`). It skips everything that is published already.
