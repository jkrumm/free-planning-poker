# The step image of `e2e` and `e2e-polish` (project.yaml steps): the pinned Playwright image of apps/room/test/ui/image (the test in
# apps/room/test/ui/cases.test.ts keeps the two the same; a step image has no build context to read it from), which holds the
# browsers the suites drive, with what `make e2e` needs on top: git and make, the bun of packageManager, and the PostgreSQL 16
# server binaries, since the suite runs its stack against a private cluster (e2e/suite/native.ts reads PG_BIN_DIR).
FROM mcr.microsoft.com/playwright:v1.66.0-noble@sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe
ARG BUN
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git make unzip postgresql-16 \
 && rm -rf /var/lib/apt/lists/*
RUN case "$(uname -m)" in x86_64) arch=x64 ;; aarch64) arch=aarch64 ;; *) exit 1 ;; esac \
 && curl -fsSL -o /tmp/bun.zip "https://github.com/oven-sh/bun/releases/download/bun-v$BUN/bun-linux-$arch.zip" \
 && unzip -q /tmp/bun.zip -d /tmp && mv "/tmp/bun-linux-$arch/bun" /usr/local/bin/bun && ln -s bun /usr/local/bin/bunx \
 && rm -rf /tmp/bun.zip "/tmp/bun-linux-$arch"
ENV PG_BIN_DIR=/usr/lib/postgresql/16/bin
