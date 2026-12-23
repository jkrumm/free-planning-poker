// The words of the three static pages that hold prose and no per-visitor data: /about, /contact and /self-hosting. A page
// reads its words here, in the language of its path; a language adds strings.pages.<locale>.ts with a named export `page`,
// found by file name, and the three pages exist in that language from then on (lib/translations.ts). A sentence with a link,
// code or strong is written with the three marks of lib/inline-markup.ts. The command blocks of /self-hosting are not words:
// they stay in pages/self-hosting.astro, in English, where the nightly workflow reads them. No bun test may call pageWords for
// a translation: import.meta.glob exists only in the Astro build.
import type { LandingLocale } from './data/landing-languages.ts'
import type { Words } from './strings.words.ts'

const english = {
  about: {
    title: 'About',
    description:
      "Johannes Krumm maintains Free Planning Poker. Why the project exists, how this site's pages are written and sourced, and how to contribute.",
    headline: 'The maintainer of Free Planning Poker',
    lead: 'Who builds Free Planning Poker, how the pages of this site are written and checked, and how you can help.',
    intro:
      'I am Johannes Krumm, and I build and run Free Planning Poker. It is free, open source and non-commercial, and I run it as a private individual. My code is at [github.com/jkrumm](https://github.com/jkrumm).',
    why: {
      heading: 'The idea behind it',
      text: 'A team that wants to estimate together should need a link, not a sign-up. You open a room, share the link and estimate: no account, no ads, no cap on rounds or rooms. The project started in February 2023. I pay for the servers myself, and it will always be free.',
    },
    writing: {
      heading: 'Writing and checking',
      text: 'AI coding agents write much of the code and draft much of the text on this site. I set the direction and I am responsible for what is published here.',
      items: [
        'Glossary entries and comparisons list their sources with the date each source was read.',
        "Automated tests run on every change, among them one that fails on a broken link between the site's own pages.",
        'If something is wrong, [write to me through the contact form](/contact) and I will correct it.',
      ],
    },
    code: {
      heading: 'The repository',
      text: 'The room, the API and this site are in one repository, [jkrumm/free-planning-poker](https://github.com/jkrumm/free-planning-poker), licensed under the [AGPLv3](/imprint#license). You can [run it yourself](/self-hosting). [How it is built](/how-it-is-built) shows the rules and the simulator at work.',
    },
    contribute: {
      heading: 'Contributing',
      text: 'Report a bug or suggest something in a [GitHub issue](https://github.com/jkrumm/free-planning-poker/issues). Open one before a larger change. The [development guide](https://github.com/jkrumm/free-planning-poker/blob/master/docs/development.md#contributing) lists the steps a change goes through.',
    },
  },
  contact: {
    title: 'Contact',
    description:
      'Questions, suggestions or feedback about Free Planning Poker: write to the maintainer with this form or open an issue on GitHub.',
    heading: 'Contact',
    intro: 'Do you have any questions, suggestions, or feedback? I would love to hear from you!',
    contribute:
      'Free Planning Poker is an open-source project, and I would be happy to receive contributions from the community. If you want to help, feel free to reach out to me or to create an issue on GitHub.',
    issue: 'Create GitHub Issue',
    name: { label: 'Name', placeholder: 'Your name' },
    email: { label: 'Email', placeholder: 'Your email' },
    subject: { label: 'Subject', placeholder: 'Subject' },
    message: { label: 'Message', placeholder: 'Your message' },
    send: 'Send message',
    status: {
      sending: 'Sending your message…',
      sent: 'Email sent. Thank you for your message, I will get back to you as soon as possible.',
      invalid: 'Email not sent: please check the fields and try again.',
      busy: 'Email not sent: too many messages in a short time. Please try again in a few minutes.',
      unavailable:
        'Email not sent: something went wrong, please try again later. You can also create an issue on GitHub (link above).',
    },
    privacy:
      'What the form sends, and to whom, is described on the [privacy page](/privacy#contact-form).',
  },
  selfHosting: {
    title: 'Self-hosting',
    description:
      'Run Free Planning Poker on your own machine with one compose file: the published image and PostgreSQL, started with a few commands.',
    heading: 'Self-hosting',
    intro:
      'Free Planning Poker is open source (AGPLv3). The room, the API and the database run from one compose file: the published image of the app and a PostgreSQL 18 container with a volume for its data. A workflow follows this page on a clean machine every night, so the commands below are the ones that work.',
    needs: {
      heading: 'What you need',
      items: [
        'Docker with Compose v2, the `docker compose` command, on Linux with an amd64 processor.',
        '`curl` and `openssl` for the commands below; about 1 GB of memory for the two containers.',
      ],
    },
    start: {
      heading: 'Start',
      intro:
        'The commands fetch the compose file and the example settings, write two generated secrets into `.env` and start both containers. They wait until both are healthy.',
      open: 'Then open [http://localhost:7740/room](http://localhost:7740/room), create a room and share its link. Rooms live in the Docker volume `free-planning-poker_postgres-data`, so they survive a restart of the machine.',
      secrets:
        "Without the two secrets `docker compose up` stops and names the one that is missing. Every other setting has a default; `.env.example` lists each one with what happens when it is unset. The files are in the repository's [deploy folder](https://github.com/jkrumm/free-planning-poker/tree/master/deploy).",
    },
    domain: {
      heading: 'Your own domain',
      text: "The port is published on this machine only. To reach it from other machines, put a reverse proxy in front of it, or set `FPP_BIND=0.0.0.0` in `.env`. Then set `ALLOWED_ORIGINS` to the address people type, for example `https://poker.example.com`: the room refuses a browser whose origin is not listed. Behind a proxy that sets the client's address in a header, name the header in `CLIENT_IP_HEADER`.",
    },
    update: {
      heading: 'Update',
      text: "The image is `ghcr.io/jkrumm/free-planning-poker`. `latest` is the newest build of the main branch, `9.0.0` and the like are releases, and `sha-` followed by a commit's first seven characters is one commit. Set `FPP_IMAGE` in `.env` to stay on one of them. The database is migrated when the new container starts.",
    },
    backup: {
      heading: 'Back up and restore',
      text: 'Back up with a dump of the database, not a copy of the volume: a copy taken while PostgreSQL runs may not be readable. The dump is one compressed file.',
      restore: 'To restore it, stop the app, load the dump and start the app again.',
    },
    more: 'Every feature of the room is described in the [documentation](/docs). The code is in the [repository on GitHub](https://github.com/jkrumm/free-planning-poker).',
    notIncluded: {
      heading: 'What is not included',
      items: [
        "**A TLS proxy.** The app speaks plain HTTP. Put Caddy, nginx, Traefik or your cloud's load balancer in front of it, and keep WebSocket upgrades on.",
        '**Analytics.** The image sends nothing to Umami or any other analytics host, and none runs beside it.',
        '**Telemetry.** Off until you set `OTEL_EXPORTER_OTLP_ENDPOINT` to your own OpenTelemetry collector, which you run yourself.',
        '**Mail for the contact form.** The form answers that it is unavailable until you set a mail gateway in `.env`.',
        '**An image for arm64.** The published image is for amd64 only.',
      ],
    },
  },
}

export type PageWords = Words<typeof english>

export function pageWords(locale: LandingLocale): PageWords {
  if (locale === 'en') return english
  const files = import.meta.glob<{ page: PageWords }>(
    ['./strings.pages.*.ts', '!./strings.pages.test.ts'],
    { eager: true },
  )
  const file = files[`./strings.pages.${locale}.ts`]
  if (file === undefined) throw new Error(`no page words for ${locale}`)
  return file.page
}
