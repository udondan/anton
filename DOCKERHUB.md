# anton

CLI and MCP server for parents to follow their children's learning progress on
[anton.app](https://anton.app) and to assign lessons to them.

> Unofficial community project. Not affiliated with, endorsed or authorized by solocode GmbH, the
> maker of ANTON.

It reads progress, weekly summaries, results per subject and activity streaks, browses the course
catalog, and assigns lesson blocks to a child or the family group. It cannot complete lessons or
help with cheating; it has no functions for that. It uses an unofficial, reverse-engineered API
that can change at any time.

- Source, documentation and releases:
  [github.com/udondan/anton](https://github.com/udondan/anton) (README in German)
- npm: [`@udondan/anton`](https://www.npmjs.com/package/@udondan/anton), with an SDK for Node.js
- MCP Registry:
  [`io.github.udondan/anton`](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.udondan/anton)

## Quick start

The login is the 8-character parent login code from the anton app, in `ANTON_LOGIN_CODE`.
`ANTON_GROUP` picks the group when there are several.

Without a command, the image starts the MCP server on stdio. `-i` keeps stdin open, which the
server uses to talk to the client; the volume keeps the local assignments:

```sh
docker run --rm -i -e ANTON_LOGIN_CODE -e ANTON_GROUP \
  -v anton:/home/node/.config/anton udondan/anton
```

In Claude Code:

```sh
claude mcp add --env ANTON_LOGIN_CODE=<your code> anton -- \
  docker run --rm -i -e ANTON_LOGIN_CODE -v anton:/home/node/.config/anton udondan/anton
```

In the configuration of another MCP client, such as `claude_desktop_config.json` of Claude
Desktop. `-e NAME` without a value passes the variable from `env` on to the container:

```json
{
  "mcpServers": {
    "anton": {
      "command": "docker",
      "args": [
        "run", "--rm", "-i",
        "-e", "ANTON_LOGIN_CODE",
        "-v", "anton:/home/node/.config/anton",
        "udondan/anton"
      ],
      "env": { "ANTON_LOGIN_CODE": "<your code>" }
    }
  }
}
```

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `ANTON_LOGIN_CODE` | Yes | The 8-character parent login code from the anton app |
| `ANTON_GROUP` | No | Default group when the parent belongs to several (case-insensitive) |
| `ANTON_ASSIGNMENTS_FILE` | No | Path of the local assignments file in the container (default: `/home/node/.config/anton/assignments.json`) |
| `ANTON_NO_SESSION_CACHE` | No | `1` turns off the session cache of the CLI |
| `ANTON_DEVICE_ID` | No | Device ID from a browser: the `deviceLogId` in the local storage of anton.app |

The children's login codes are not needed. anton.app counts logins per device and asks for a
CAPTCHA after too many; without `ANTON_DEVICE_ID`, all installations share a built-in device ID.
The same keys can be set in the config file `/home/node/.config/anton/config` (`KEY=VALUE`, mode
`0600`); environment variables win.

## MCP tools

24 tools:

| Tool | Returns or does |
| --- | --- |
| `get_status` | Login status, groups and children |
| `list_groups` | All groups the parent belongs to |
| `get_group` | Family members and the blocks assigned now |
| `get_group_assignments` | Assigned blocks, by child and week |
| `pin_block`, `unpin_block` | Assign a lesson block to a child or the group, or remove it |
| `list_children` | The children of the group |
| `get_progress` | Finished levels and stars of a child |
| `get_events` | The raw event log of a child |
| `get_level_progress` | Results per level |
| `check_assignment_completion` | Which assigned blocks a child has finished |
| `get_weekly_summary` | Levels, time and stars of a week |
| `get_subject_summary` | Accuracy, stars, time and trend per subject |
| `get_activity_timeline` | Active days, streaks and gaps |
| `compare_children` | All children side by side |
| `list_plans`, `list_topics`, `get_topic_blocks`, `get_plan` | The course catalog (about 285 courses) |
| `get_lesson` | The content of a lesson |
| `list_assignments`, `assign_lesson`, `update_assignment`, `delete_assignment` | Local assignments |

Only `pin_block` and `unpin_block` change the anton.app account. The
[README](https://github.com/udondan/anton#verfügbare-mcp-tools) describes every tool.

## CLI

With a command, the image runs the CLI:

```sh
docker run --rm -e ANTON_LOGIN_CODE -e ANTON_GROUP udondan/anton weekly Emma
```

As an alias, with a volume for the session cache and the local assignments:

```sh
alias anton='docker run --rm -e ANTON_LOGIN_CODE -e ANTON_GROUP -v anton:/home/node/.config/anton udondan/anton'
anton status
anton subjects Emma --subject mat
anton pin c-mat-4 --topic-title Brüche --block-title zuordnen --child Emma
```

Commands: `status`, `groups`, `group`, `children`, `plans`, `topics`, `blocks`, `plan`,
`lesson`, `pin`, `pins`, `unpin`, `progress`, `events`, `level-progress`, `weekly`, `subjects`,
`timeline`, `completion`, `compare`, `assign`, `assignments`, `update-assignment` and
`delete-assignment`.
`anton --help` and the [README](https://github.com/udondan/anton#cli) explain them.

## Data in the container

The config file, the session cache and the local assignments live in `/home/node/.config/anton`
and are lost with the container unless a volume is mounted there. The container runs as UID 1000;
a host directory mounted there (`-v ~/.config/anton:/home/node/.config/anton`) must belong to that
user.

## Docker MCP Toolkit

The image carries the labels of the Docker MCP Toolkit. A server definition is in
[docker-mcp.yml](https://github.com/udondan/anton/blob/main/docker-mcp.yml); set the secret
`anton.login_code` with `docker mcp secret set`. The
[README](https://github.com/udondan/anton#docker-mcp-toolkit) shows the setup.

## Tags and platforms

- `latest`: the latest release
- `x`, `x.y`, `x.y.z` (e.g. `2`, `2.0`, `2.0.1`): the latest release of a major or minor version,
  or an exact release

Images are built for `linux/amd64` and `linux/arm64` on Node.js (Alpine), run as the unprivileged
user `node` (UID 1000), come with SBOM and provenance attestations, and are signed with cosign:

```sh
cosign verify udondan/anton \
  --certificate-identity-regexp '^https://github\.com/udondan/anton/\.github/workflows/publish\.yml@refs/(tags/v|heads/main$)' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## License

Licensed under [MIT](https://github.com/udondan/anton/blob/main/LICENSE). ANTON and anton.app are
products and trademarks of solocode GmbH; the names are used only to describe compatibility. Use at
your own risk and in line with the terms of use of ANTON. Security issues:
[SECURITY.md](https://github.com/udondan/anton/blob/main/SECURITY.md).
