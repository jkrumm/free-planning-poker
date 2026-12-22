# The step image of the `ui-*` steps and `arena-score` (project.yaml steps): the pinned Playwright image of `image` (the test in cases.test.ts keeps
# the two the same; a step image has no build context to read it from) with what a step needs on top: git and make, and the bun
# of packageManager. The step host runs the tests in it directly, with no Docker daemon, so `run.ts` sees UI_IN_IMAGE.
FROM mcr.microsoft.com/playwright:v1.66.0-noble@sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe
ARG BUN
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git make unzip \
 && rm -rf /var/lib/apt/lists/*
RUN case "$(uname -m)" in x86_64) arch=x64 ;; aarch64) arch=aarch64 ;; *) exit 1 ;; esac \
 && curl -fsSL -o /tmp/bun.zip "https://github.com/oven-sh/bun/releases/download/bun-v$BUN/bun-linux-$arch.zip" \
 && unzip -q /tmp/bun.zip -d /tmp && mv "/tmp/bun-linux-$arch/bun" /usr/local/bin/bun && ln -s bun /usr/local/bin/bunx \
 && rm -rf /tmp/bun.zip "/tmp/bun-linux-$arch"
ENV UI_IN_IMAGE=1
