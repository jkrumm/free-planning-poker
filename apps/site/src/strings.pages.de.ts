// About, contact and self-hosting in German, in the terms of docs/v9/glossary-i18n.md (du-form). A draft until a speaker has
// read it (data/landing-languages.ts). The facts and the links are the English words' (strings.pages.ts); change them
// together. Commands, file names and settings stay as they are.
import type { PageWords } from './strings.pages.ts'

export const page: PageWords = {
  about: {
    title: 'Über das Projekt',
    description:
      'Johannes Krumm betreibt Free Planning Poker. Warum es das Projekt gibt, wie die Seiten dieser Website geschrieben und belegt werden und wie du mithelfen kannst.',
    headline: 'Der Maintainer von Free Planning Poker',
    lead: 'Wer Free Planning Poker baut, wie die Seiten dieser Website geschrieben und geprüft werden und wie du helfen kannst.',
    intro:
      'Ich bin Johannes Krumm und baue und betreibe Free Planning Poker. Es ist kostenlos, Open Source und nicht kommerziell, und ich betreibe es als Privatperson. Meinen Code findest du unter [github.com/jkrumm](https://github.com/jkrumm).',
    why: {
      heading: 'Die Idee dahinter',
      text: 'Ein Team, das gemeinsam schätzen will, sollte einen Link brauchen und keine Anmeldung. Du öffnest einen Raum, teilst den Link und schätzt: ohne Konto, ohne Werbung, ohne Begrenzung der Runden oder Räume. Das Projekt startete im Februar 2023. Die Server bezahle ich selbst, und es bleibt für immer kostenlos.',
    },
    writing: {
      heading: 'Schreiben und Prüfen',
      text: 'KI-Coding-Agenten schreiben einen großen Teil des Codes und entwerfen einen großen Teil der Texte dieser Website. Ich gebe die Richtung vor und verantworte, was hier veröffentlicht wird.',
      items: [
        'Glossareinträge und Vergleiche nennen ihre Quellen mit dem Datum, an dem die jeweilige Quelle gelesen wurde.',
        'Automatische Tests laufen bei jeder Änderung, darunter einer, der bei einem kaputten Link zwischen den eigenen Seiten der Website fehlschlägt.',
        'Wenn etwas falsch ist, [schreib mir über das Kontaktformular](/contact), dann korrigiere ich es.',
      ],
    },
    code: {
      heading: 'Das Repository',
      text: 'Der Raum, die API und diese Website liegen in einem Repository, [jkrumm/free-planning-poker](https://github.com/jkrumm/free-planning-poker), unter der Lizenz [AGPLv3](/imprint#license). Du kannst es [selbst betreiben](/self-hosting). [So ist es gebaut](/how-it-is-built) zeigt die Regeln und den Simulator bei der Arbeit, auf Englisch.',
    },
    contribute: {
      heading: 'Mitmachen',
      text: 'Melde einen Fehler oder schlage etwas vor in einem [GitHub-Issue](https://github.com/jkrumm/free-planning-poker/issues). Öffne vor einer größeren Änderung eines. Die [Entwicklungsanleitung](https://github.com/jkrumm/free-planning-poker/blob/master/docs/development.md#contributing) listet die Schritte auf, die eine Änderung durchläuft.',
    },
  },
  contact: {
    title: 'Kontakt',
    description:
      'Fragen, Vorschläge oder Feedback zu Free Planning Poker: Schreib dem Maintainer mit diesem Formular oder öffne ein Issue auf GitHub.',
    heading: 'Kontakt',
    intro: 'Hast du Fragen, Vorschläge oder Feedback? Ich freue mich, von dir zu hören!',
    contribute:
      'Free Planning Poker ist ein Open-Source-Projekt, und ich freue mich über Beiträge aus der Community. Wenn du helfen möchtest, melde dich gern bei mir oder erstelle ein Issue auf GitHub.',
    issue: 'GitHub-Issue erstellen',
    name: { label: 'Name', placeholder: 'Dein Name' },
    email: { label: 'E-Mail', placeholder: 'Deine E-Mail-Adresse' },
    subject: { label: 'Betreff', placeholder: 'Betreff' },
    message: { label: 'Nachricht', placeholder: 'Deine Nachricht' },
    send: 'Nachricht senden',
    status: {
      sending: 'Deine Nachricht wird gesendet…',
      sent: 'E-Mail gesendet. Danke für deine Nachricht, ich melde mich so schnell wie möglich.',
      invalid: 'E-Mail nicht gesendet: Bitte prüfe die Felder und versuche es noch einmal.',
      busy: 'E-Mail nicht gesendet: zu viele Nachrichten in kurzer Zeit. Bitte versuche es in ein paar Minuten noch einmal.',
      unavailable:
        'E-Mail nicht gesendet: Etwas ist schiefgelaufen, bitte versuche es später noch einmal. Du kannst auch ein Issue auf GitHub erstellen (Link oben).',
    },
    privacy:
      'Was das Formular sendet und an wen, steht auf der [Datenschutzseite](/privacy#contact-form).',
  },
  selfHosting: {
    title: 'Self-Hosting',
    description:
      'Betreibe Free Planning Poker auf deinem eigenen Rechner mit einer Compose-Datei: das veröffentlichte Image und PostgreSQL, gestartet mit wenigen Befehlen.',
    heading: 'Self-Hosting',
    intro:
      'Free Planning Poker ist Open Source (AGPLv3). Der Raum, die API und die Datenbank laufen aus einer Compose-Datei: dem veröffentlichten Image der App und einem PostgreSQL-18-Container mit einem Volume für seine Daten. Ein Workflow spielt diese Anleitung jede Nacht auf einem frischen Rechner durch, die Befehle unten sind also die, die funktionieren.',
    needs: {
      heading: 'Was du brauchst',
      items: [
        'Docker mit Compose v2, dem Befehl `docker compose`, auf Linux mit einem amd64-Prozessor.',
        '`curl` und `openssl` für die Befehle unten; etwa 1 GB Arbeitsspeicher für die beiden Container.',
      ],
    },
    start: {
      heading: 'Starten',
      intro:
        'Die Befehle laden die Compose-Datei und die Beispieleinstellungen herunter, schreiben zwei erzeugte Geheimnisse in `.env` und starten beide Container. Sie warten, bis beide gesund sind.',
      open: 'Öffne dann [http://localhost:7740/room](http://localhost:7740/room), erstelle einen Raum und teile seinen Link. Die Räume liegen im Docker-Volume `free-planning-poker_postgres-data` und überstehen daher einen Neustart des Rechners.',
      secrets:
        'Ohne die beiden Geheimnisse bricht `docker compose up` ab und nennt das fehlende. Jede andere Einstellung hat einen Standardwert; `.env.example` listet jede mit dem auf, was passiert, wenn sie nicht gesetzt ist. Die Dateien liegen im [deploy-Ordner](https://github.com/jkrumm/free-planning-poker/tree/master/deploy) des Repositorys.',
    },
    domain: {
      heading: 'Deine eigene Domain',
      text: 'Der Port wird nur auf diesem Rechner veröffentlicht. Um ihn von anderen Rechnern zu erreichen, setze einen Reverse-Proxy davor oder setze `FPP_BIND=0.0.0.0` in `.env`. Setze dann `ALLOWED_ORIGINS` auf die Adresse, die die Leute eintippen, zum Beispiel `https://poker.example.com`: Der Raum weist einen Browser ab, dessen Origin nicht aufgeführt ist. Hinter einem Proxy, der die Adresse des Clients in einen Header schreibt, nenne den Header in `CLIENT_IP_HEADER`.',
    },
    update: {
      heading: 'Aktualisieren',
      text: 'Das Image ist `ghcr.io/jkrumm/free-planning-poker`. `latest` ist der neueste Build des Hauptbranches, `9.0.0` und ähnliche sind Releases, und `sha-` gefolgt von den ersten sieben Zeichen eines Commits ist genau dieser Commit. Setze `FPP_IMAGE` in `.env`, um bei einem davon zu bleiben. Die Datenbank wird migriert, wenn der neue Container startet.',
    },
    backup: {
      heading: 'Sichern und wiederherstellen',
      text: 'Sichere mit einem Dump der Datenbank, nicht mit einer Kopie des Volumes: Eine Kopie, die entsteht, während PostgreSQL läuft, ist womöglich nicht lesbar. Der Dump ist eine komprimierte Datei.',
      restore:
        'Zum Wiederherstellen stoppst du die App, spielst den Dump ein und startest die App wieder.',
    },
    more: 'Jede Funktion des Raums ist in der [Dokumentation](/docs) beschrieben. Der Code liegt im [Repository auf GitHub](https://github.com/jkrumm/free-planning-poker).',
    notIncluded: {
      heading: 'Was nicht dabei ist',
      items: [
        '**Ein TLS-Proxy.** Die App spricht unverschlüsseltes HTTP. Setze Caddy, nginx, Traefik oder den Load Balancer deiner Cloud davor und lass WebSocket-Upgrades aktiviert.',
        '**Analytics.** Das Image sendet nichts an Umami oder einen anderen Analytics-Host, und es läuft auch keiner mit.',
        '**Telemetrie.** Aus, bis du `OTEL_EXPORTER_OTLP_ENDPOINT` auf deinen eigenen OpenTelemetry-Collector setzt, den du selbst betreibst.',
        '**Mail für das Kontaktformular.** Das Formular antwortet, dass es nicht verfügbar ist, bis du in `.env` ein Mail-Gateway setzt.',
        '**Ein Image für arm64.** Das veröffentlichte Image gibt es nur für amd64.',
      ],
    },
  },
}
