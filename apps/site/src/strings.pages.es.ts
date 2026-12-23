// About, contact and self-hosting in Spanish, in the terms of docs/v9/glossary-i18n.md (tú-form). A draft until a speaker has
// read it (data/landing-languages.ts). The facts and the links are the English words' (strings.pages.ts); change them
// together. Commands, file names and settings stay as they are.
import type { PageWords } from './strings.pages.ts'

export const page: PageWords = {
  about: {
    title: 'Sobre el proyecto',
    description:
      'Johannes Krumm mantiene Free Planning Poker. Por qué existe el proyecto, cómo se escriben y documentan las páginas de este sitio y cómo colaborar.',
    headline: 'El mantenedor de Free Planning Poker',
    lead: 'Quién construye Free Planning Poker, cómo se escriben y revisan las páginas de este sitio y cómo puedes ayudar.',
    intro:
      'Soy Johannes Krumm y construyo y mantengo Free Planning Poker. Es gratis, de código abierto y sin ánimo de lucro, y lo llevo como particular. Mi código está en [github.com/jkrumm](https://github.com/jkrumm).',
    why: {
      heading: 'La idea de fondo',
      text: 'Un equipo que quiere estimar en conjunto debería necesitar un enlace y no un registro. Abres una sala, compartes el enlace y estimas: sin cuenta, sin anuncios y sin límite de rondas ni de salas. El proyecto empezó en febrero de 2023. Los servidores los pago yo, y siempre será gratis.',
    },
    writing: {
      heading: 'Escribir y revisar',
      text: 'Agentes de programación con IA escriben buena parte del código y redactan buena parte de los textos de este sitio. Yo marco el rumbo y respondo de lo que se publica aquí.',
      items: [
        'Las entradas del glosario y las comparativas citan sus fuentes con la fecha en que se leyó cada una.',
        'Con cada cambio se ejecutan pruebas automáticas, entre ellas una que falla si hay un enlace roto entre las propias páginas del sitio.',
        'Si algo está mal, [escríbeme con el formulario de contacto](/contact) y lo corregiré.',
      ],
    },
    code: {
      heading: 'El repositorio',
      text: 'La sala, la API y este sitio están en un único repositorio, [jkrumm/free-planning-poker](https://github.com/jkrumm/free-planning-poker), con licencia [AGPLv3](/imprint#license). Puedes [alojarlo tú mismo](/self-hosting). [Cómo está hecho](/how-it-is-built) muestra las reglas y el simulador en marcha, en inglés.',
    },
    contribute: {
      heading: 'Colaborar',
      text: 'Informa de un error o propón algo en un [issue de GitHub](https://github.com/jkrumm/free-planning-poker/issues). Abre uno antes de un cambio grande. La [guía de desarrollo](https://github.com/jkrumm/free-planning-poker/blob/master/docs/development.md#contributing) enumera los pasos que sigue un cambio.',
    },
  },
  contact: {
    title: 'Contacto',
    description:
      'Preguntas, sugerencias o comentarios sobre Free Planning Poker: escribe al mantenedor con este formulario o abre un issue en GitHub.',
    heading: 'Contacto',
    intro: '¿Tienes preguntas, sugerencias o comentarios? ¡Escríbeme!',
    contribute:
      'Free Planning Poker es un proyecto de código abierto y las contribuciones de la comunidad son bienvenidas. Si quieres ayudar, escríbeme o crea un issue en GitHub.',
    issue: 'Crear un issue en GitHub',
    name: { label: 'Nombre', placeholder: 'Tu nombre' },
    email: { label: 'Correo electrónico', placeholder: 'Tu correo electrónico' },
    subject: { label: 'Asunto', placeholder: 'Asunto' },
    message: { label: 'Mensaje', placeholder: 'Tu mensaje' },
    send: 'Enviar mensaje',
    status: {
      sending: 'Enviando tu mensaje…',
      sent: 'Correo enviado. Gracias por tu mensaje, te responderé lo antes posible.',
      invalid: 'Correo no enviado: revisa los campos e inténtalo de nuevo.',
      busy: 'Correo no enviado: demasiados mensajes en poco tiempo. Inténtalo de nuevo en unos minutos.',
      unavailable:
        'Correo no enviado: algo ha fallado, inténtalo más tarde. También puedes crear un issue en GitHub (enlace arriba).',
    },
    privacy:
      'Qué envía el formulario y a quién se describe en la [página de privacidad](/privacy#contact-form).',
  },
  selfHosting: {
    title: 'Autoalojamiento',
    description:
      'Ejecuta Free Planning Poker en tu propia máquina con un archivo compose: la imagen publicada y PostgreSQL, en marcha con unos pocos comandos.',
    heading: 'Autoalojamiento',
    intro:
      'Free Planning Poker es de código abierto (AGPLv3). La sala, la API y la base de datos se ejecutan desde un archivo compose: la imagen publicada de la aplicación y un contenedor PostgreSQL 18 con un volumen para sus datos. Cada noche, un flujo de trabajo ejecuta los pasos de esta página en una máquina limpia, así que los comandos de abajo son los que funcionan.',
    needs: {
      heading: 'Qué necesitas',
      items: [
        'Docker con Compose v2, el comando `docker compose`, en Linux con un procesador amd64.',
        '`curl` y `openssl` para los comandos de abajo; alrededor de 1 GB de memoria para los dos contenedores.',
      ],
    },
    start: {
      heading: 'Arrancar',
      intro:
        'Los comandos descargan el archivo compose y los ajustes de ejemplo, escriben dos secretos generados en `.env` y arrancan ambos contenedores. Esperan hasta que los dos estén sanos.',
      open: 'Después abre [http://localhost:7740/room](http://localhost:7740/room), crea una sala y comparte su enlace. Las salas viven en el volumen de Docker `free-planning-poker_postgres-data`, así que sobreviven a un reinicio de la máquina.',
      secrets:
        'Sin los dos secretos, `docker compose up` se detiene y nombra el que falta. Los demás ajustes tienen un valor predeterminado; `.env.example` enumera cada uno con lo que pasa si no está definido. Los archivos están en la [carpeta deploy](https://github.com/jkrumm/free-planning-poker/tree/master/deploy) del repositorio.',
    },
    domain: {
      heading: 'Tu propio dominio',
      text: 'El puerto solo se publica en esta máquina. Para llegar desde otras, pon delante un proxy inverso o define `FPP_BIND=0.0.0.0` en `.env`. Después pon en `ALLOWED_ORIGINS` la dirección que escribe la gente, por ejemplo `https://poker.example.com`: la sala rechaza un navegador cuyo origen no esté en la lista. Detrás de un proxy que pone la dirección del cliente en una cabecera, nombra esa cabecera en `CLIENT_IP_HEADER`.',
    },
    update: {
      heading: 'Actualizar',
      text: 'La imagen es `ghcr.io/jkrumm/free-planning-poker`. `latest` es la compilación más reciente de la rama principal, `9.0.0` y similares son versiones, y `sha-` seguido de los siete primeros caracteres de un commit es ese commit. Define `FPP_IMAGE` en `.env` para quedarte en una de ellas. La base de datos se migra cuando arranca el contenedor nuevo.',
    },
    backup: {
      heading: 'Copia de seguridad y restauración',
      text: 'Haz copia con un volcado de la base de datos, no con una copia del volumen: una copia hecha mientras PostgreSQL se ejecuta puede no ser legible. El volcado es un único archivo comprimido.',
      restore: 'Para restaurarlo, detén la aplicación, carga el volcado y arráncala de nuevo.',
    },
    more: 'Cada función de la sala está descrita en la [documentación](/docs). El código está en el [repositorio de GitHub](https://github.com/jkrumm/free-planning-poker).',
    notIncluded: {
      heading: 'Qué no está incluido',
      items: [
        '**Un proxy TLS.** La aplicación habla HTTP sin cifrar. Pon delante Caddy, nginx, Traefik o el balanceador de tu nube y permite el cambio de protocolo (upgrade) a WebSocket.',
        '**Analítica.** La imagen no envía nada a Umami ni a ningún otro servidor de analítica, y ninguno se ejecuta a su lado.',
        '**Telemetría.** Desactivada hasta que definas `OTEL_EXPORTER_OTLP_ENDPOINT` con tu propio colector de OpenTelemetry, que ejecutas tú.',
        '**Correo para el formulario de contacto.** El formulario responde que no está disponible hasta que definas una pasarela de correo en `.env`.',
        '**Una imagen para arm64.** La imagen publicada es solo para amd64.',
      ],
    },
  },
}
