<!-- about:start -->
# Free Planning Poker

Straightforward sprint planning poker. No sign-up, unlimited votes.

[![CI](https://github.com/jkrumm/free-planning-poker/actions/workflows/ci.yml/badge.svg)](https://github.com/jkrumm/free-planning-poker/actions/workflows/ci.yml) [![Scan](https://github.com/jkrumm/free-planning-poker/actions/workflows/security.yml/badge.svg)](https://github.com/jkrumm/free-planning-poker/actions/workflows/security.yml) [![Licence](https://img.shields.io/github/license/jkrumm/free-planning-poker)](https://github.com/jkrumm/free-planning-poker)

[Website](https://free-planning-poker.com) · [GitHub](https://github.com/jkrumm/free-planning-poker)

Built with [Basalt UI](https://basalt-ui.com) and [RollHook](https://rollhook.com).
<!-- about:end -->

![A round: face-down cards turn over on the table, showing a spread from 3 to 13. A panel lists who played what.](docs/img/round.webp)

Free planning poker with no account: open a room, share the link, everyone picks a card and all turn at once.

- A room seats 30 players and 20 spectators.
- The server holds every card back until the reveal.
- This README describes the rewrite, in beta at [next.free-planning-poker.com](https://next.free-planning-poker.com). [free-planning-poker.com](https://free-planning-poker.com) still runs version 1.

AI agents: read [AGENTS.md](AGENTS.md).

## Five promises you can check

- **A seat in one click and one name.** From the landing page: no account, no dialog. [Try it](https://next.free-planning-poker.com/room/new).
- **Free without caps.** No cap on rounds or rooms, no ads. [Every limit a room has](packages/room-core/src/protocol/names.ts).
- **Hidden votes until reveal.** Not even the browser's network tab shows another player's card. [The test that reads every frame](e2e/suite/votes.e2e.ts).
- **No name in any record.** No cookie, no banner; history knows seats by number. Names live only in the running room, which expires. [The database schema](apps/api/src/db/schema.ts).
- **Your seat and vote survive.** A reload, a sleeping phone or a new server version never costs you either. [The reload test](e2e/suite/votes.e2e.ts) and [the server swap test](e2e/suite/restart.e2e.ts).

[How it is built](https://next.free-planning-poker.com/how-it-is-built) shows how a hidden vote stays hidden and what became of the votes when we replaced the server, with the rules and the room simulator to run in your browser.

## Run it yourself

Paste one block to host it yourself with one compose file: the app's published image and PostgreSQL. You need Docker with Compose v2 on Linux (amd64), plus curl and openssl.

```bash
mkdir free-planning-poker
cd free-planning-poker
curl -fsSLO https://raw.githubusercontent.com/jkrumm/free-planning-poker/master/deploy/compose.yml
curl -fsSL https://raw.githubusercontent.com/jkrumm/free-planning-poker/master/deploy/.env.example -o .env
sed -i.bak "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|; s|^VISITOR_KEY=.*|VISITOR_KEY=$(openssl rand -hex 32)|" .env
rm .env.bak
docker compose up -d --wait
```

Then open `http://localhost:7740/room`. For your own domain, updates and backups, see the [self-hosting page](https://next.free-planning-poker.com/self-hosting).

## Contributing

[How to build, report bugs and contribute a change](docs/development.md#contributing).

Licence: [AGPL-3.0](LICENSE).
