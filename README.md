# Free Planning Poker

Free Planning Poker is a free, open-source planning poker app for agile teams: open a room, share the link, estimate together, no account.

![A round: face-down cards turn over on the table, showing a spread from 3 to 13. A panel lists who played what.](docs/img/round.webp)

**Play it at [free-planning-poker.com](https://free-planning-poker.com).** Today that address still runs version 1; try the rewrite described here on the beta host, [next.free-planning-poker.com](https://next.free-planning-poker.com).

Planning poker is for the disagreement. Everyone picks a card, nobody sees the others, then all turn at once. A 3 next to a 13 means two people picture the work differently, and that is the conversation to have. New to it? Read [the guide](https://next.free-planning-poker.com/guide). Every feature of the room is explained in [the documentation](https://next.free-planning-poker.com/docs).

## Five promises you can check

| Promise | The fact behind it |
|-|-|
| From the landing page to a seat in under 10 seconds | One click, one name field, no account and no dialog in between. |
| No cap on rounds or rooms, and no ads | A room seats 30 players and 20 spectators. Nothing is paid. |
| Nobody sees a vote before the reveal | The server holds every card back, so not even the browser's network tab shows another player's card. |
| No account, no cookie, no banner, and no name in any record | Visits are counted by cookieless Umami. History knows seats by number; names live only in the running room, which expires. |
| A reload never costs you your seat or your vote | Neither does a sleeping phone or a new version of the server: your seat waits for you. |

## Run it yourself

One compose file: the app's published image and PostgreSQL. You need Docker with Compose v2 on Linux (amd64), plus `curl` and `openssl`. Paste this:

```bash
mkdir free-planning-poker
cd free-planning-poker
curl -fsSLO https://raw.githubusercontent.com/jkrumm/free-planning-poker/master/deploy/compose.yml
curl -fsSL https://raw.githubusercontent.com/jkrumm/free-planning-poker/master/deploy/.env.example -o .env
sed -i.bak "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|; s|^VISITOR_KEY=.*|VISITOR_KEY=$(openssl rand -hex 32)|" .env
rm .env.bak
docker compose up -d --wait
```

Then open `http://localhost:7740/room`. Your own domain, updates and backups are on the [self-hosting page](https://next.free-planning-poker.com/self-hosting).

## Contributing

Bug reports and ideas are welcome as [issues](https://github.com/jkrumm/free-planning-poker/issues). Open one before a larger change: the rewrite follows a plan ([docs/plan/v9](docs/plan/v9/plan.md)), mostly built by coding agents.

[AGENTS.md](AGENTS.md) holds the repo map and the rules, for people as much as for agents. [docs/README.md](docs/README.md) lists every other document.

```bash
bun install --frozen-lockfile   # Bun version: "packageManager" in package.json
make check-fast                 # format, lint, types, boundaries, unit tests
```

CI runs the full gate, `make check`, which adds the server tests, the build and the interface tests. To run it locally, see [docs/development.md](docs/development.md).

A change ships like this:

1. A pull request into `master`, filled from the [template](.github/pull_request_template.md).
2. Commits as `<type>: <subject>` ([Conventional Commits](https://www.conventionalcommits.org/)).
3. A release note if a user or self-hoster will notice: `bunx changie new`.
4. A green `ci` check, then a rebase merge.

**Version 1**, the app in production today, lives on the branch [`v1`](https://github.com/jkrumm/free-planning-poker/tree/v1). Fixes for the live site go there, not to `master`.

## Licence

[GNU Affero General Public License v3.0](LICENSE). If you run a changed version for others, you offer them its source.
