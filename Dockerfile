# Expects a compiled dist/ next to it: `mise run docker-build` builds it first.
# TypeScript and the rest of the dev tooling stay out of the Docker build.

# Bun only installs the runtime dependencies from bun.lock. The runtime image
# has no Bun. Keep the Bun version in line with mise.toml.
FROM oven/bun:1.4.5-alpine@sha256:da816670775f4c2b4e990b6b1847cf5540dcdc721a42033dd331ce7a88ba6a3b AS deps

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile --ignore-scripts

FROM node:26-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb

LABEL com.docker.desktop.mcp="true"
LABEL com.docker.desktop.mcp.name="anton"

WORKDIR /app

COPY package.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY dist/ dist/

# npm and corepack aren't needed at runtime, and their bundled dependencies
# show up in vulnerability scans. apk upgrade pulls fixes for Alpine packages
# released after the base image.
# ~/.config/anton holds the config file, the CLI session cache and the local
# assignments. It exists in the image and belongs to the node user, so a named
# volume mounted there starts out writable for that user.
RUN apk upgrade --no-cache \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
       /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
       /root/.npm \
    && mkdir -p /home/node/.config/anton \
    && chown -R 1000:1000 /home/node/.config \
    && chmod 0700 /home/node/.config/anton

# The node user of the base image, by ID so the runtime can tell it isn't root.
USER 1000:1000

# `docker run udondan/anton <command>` runs the CLI; without a command the
# image starts the MCP server, which is what the Docker MCP Toolkit expects.
ENTRYPOINT ["node", "/app/dist/cli.js"]
CMD ["mcp"]
