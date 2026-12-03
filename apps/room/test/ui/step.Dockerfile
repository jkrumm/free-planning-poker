# The step image of `ui-test` (project.yaml steps.ui-test): the pinned Playwright image of `image` (the test in cases.test.ts keeps
# the two the same; a step image has no build context to read it from) with what a step needs on top: git and make, and the bun
# of packageManager. The step host runs the tests in it directly, with no Docker daemon, so `run.ts` sees UI_IN_IMAGE.
FROM mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579
ARG BUN
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git make unzip \
 && rm -rf /var/lib/apt/lists/*
RUN case "$(uname -m)" in x86_64) arch=x64 ;; aarch64) arch=aarch64 ;; *) exit 1 ;; esac \
 && curl -fsSL -o /tmp/bun.zip "https://github.com/oven-sh/bun/releases/download/bun-v$BUN/bun-linux-$arch.zip" \
 && unzip -q /tmp/bun.zip -d /tmp && mv "/tmp/bun-linux-$arch/bun" /usr/local/bin/bun && ln -s bun /usr/local/bin/bunx \
 && rm -rf /tmp/bun.zip "/tmp/bun-linux-$arch"
ENV UI_IN_IMAGE=1
