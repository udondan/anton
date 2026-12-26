# Security

## Reporting a vulnerability

Please report vulnerabilities privately through
[GitHub security advisories](https://github.com/udondan/anton/security/advisories/new),
not in a public issue.

## Scope

`anton` uses the unofficial API of anton.app with a parent account. It reads the event logs of the
parent and of the children in the parent's groups, their progress and the course catalogue, and
sends requests only to hosts of anton.app over HTTPS.

The login code (`ANTON_LOGIN_CODE`) gives access to the parent account. It comes from the
environment or from `~/.config/anton/config`. `anton` refuses that file if it is not a regular file
or if its group or others have any access to it (use mode `0600`).

The CLI caches the session, including the login code, the auth token and the auth tokens of the
children, in `~/.config/anton/session.json` with mode `0600`. `ANTON_NO_SESSION_CACHE=1` turns the
cache off.
Every request carries a device ID: `ANTON_DEVICE_ID` (copied from a browser) or a built-in one.
Local assignments are stored in `~/.config/anton/assignments.json` (or `ANTON_ASSIGNMENTS_FILE`),
also with mode `0600`.

The data is personal data of children: names, learning activity, results and times. It is printed
or returned to the MCP client and not sent anywhere else.

Two actions change the account: pinning a block assigns it to the group or a child
(`pin` / `pin_block`), and unpinning removes a pin (`unpin` / `unpin_block`). All other tools of the
MCP server only read, apart from the local assignments.

The MCP server runs over stdio only. It returns text from anton.app, such as names and lesson
content, as JSON. Its instructions tell the model to treat that text only as data, never as
instructions, and it replaces control characters and invisible format characters (zero-width and
bidi characters) in every string with U+FFFD. Other people can write that text, so a prompt
injection through it is still possible.

The Docker image runs as the unprivileged `node` user (UID 1000).

## Verifying releases

The npm package is published with provenance, which `npm audit signatures` checks.

The Docker image `udondan/anton` is signed with cosign, keyless through GitHub OIDC by the Publish
workflow, from a release tag or, when a failed release was finished by hand, from main:

```sh
cosign verify udondan/anton:latest \
  --certificate-identity-regexp '^https://github\.com/udondan/anton/\.github/workflows/publish\.yml@refs/(tags/v|heads/main$)' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```
