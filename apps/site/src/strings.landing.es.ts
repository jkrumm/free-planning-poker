// The landing page in Spanish: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeEs: ChromeStrings = {
  homeTitle: 'Free Planning Poker online | Sin registro',
  navLabel: 'Navegación principal',
  footerLabel: 'Pie de página',
  draftLine: 'Borrador: esta página aún no está publicada.',
  menuLabel: 'Menú',
  theme: {
    group: 'Esquema de color',
    options: {
      light: 'Claro',
      dark: 'Oscuro',
      auto: 'Sistema',
    },
  },
  start: {
    text: 'Empezar a estimar',
    href: '/room/new',
  },
  pages: {
    guide: {
      text: 'Guía',
      href: '/guide',
    },
    docs: {
      text: 'Documentación',
      href: '/docs',
    },
    statistics: {
      text: 'Estadísticas',
      href: '/analytics',
    },
    roadmap: {
      text: 'Hoja de ruta',
      href: '/roadmap',
    },
    selfHosting: {
      text: 'Autoalojamiento',
      href: '/self-hosting',
    },
    contact: {
      text: 'Contacto',
      href: '/contact',
    },
    about: {
      text: 'Acerca de',
      href: '/about',
    },
    privacy: {
      text: 'Privacidad',
      href: '/privacy',
    },
    imprint: {
      text: 'Aviso legal',
      href: '/imprint',
    },
  },
  repository: {
    text: 'GitHub',
    href: 'https://github.com/jkrumm/free-planning-poker',
  },
  donation: {
    text: 'Donar',
  },
  footerColumns: {
    product: 'Producto',
    project: 'Proyecto',
    legal: 'Legal',
  },
  blog: {
    text: 'Blog',
    href: '/blog',
  },
  releases: {
    text: 'Versiones',
    href: 'https://github.com/jkrumm/free-planning-poker/releases',
  },
  license: {
    text: 'AGPLv3',
    href: '/imprint#license',
  },
  credit: 'Creado por Johannes Krumm',
  backToTop: 'Volver arriba',
  vs: {
    indexTitle: 'Comparativas',
    href: '/vs',
  },
}

export const landingEs: LandingWords = {
  description:
    'Planning poker gratis para equipos ágiles: abre una sala, comparte el enlace, vota en secreto y revela a la vez. Sin cuenta, sin límite de rondas y de código abierto.',
  hero: {
    // Two sentences, so a wide page breaks the headline between them.
    title: 'Planning poker gratis.',
    claim: 'Sin cuenta ni límite de rondas.',
    friction:
      'Para refinamientos en remoto: sin registro, sin anuncios, sin aviso de cookies, y ninguna carta llega al navegador antes de la revelación.',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    users: 'personas planificaron con la versión 1',
    estimations: 'estimaciones con la versión 1',
    release: 'última versión, {day}',
    licence: 'licencia de código abierto',
    read: 'Leído el {day}',
  },
  game: {
    topicOf: 'Tema {no} de {count}',
    pick: 'Elige tu carta para jugar la ronda.',
    agreed: 'Esa es una ronda completa.',
    agreedNext: 'Tu equipo juega en esta misma mesa, desde cualquier navegador.',
    near: 'Casi de acuerdo.',
    nearNext: 'Se decide una carta o se vota de nuevo.',
    split: 'Todavía no hay acuerdo.',
    splitNext: 'Primero explican la carta más baja y la más alta, y luego todos votan de nuevo.',
    noEstimate: 'No hay estimación en esta ronda.',
    talkNext: 'Se habla y se vota de nuevo.',
    start: { text: 'Empezar una mesa real', href: chromeEs.start.href },
    skip: 'Saltar la ronda: empezar una mesa real',
    sound: 'Sonido',
  },
  play: { first: 'Reproducir la ronda', again: 'Volver a reproducirla' },
  languages: 'Idioma',
  start: {
    text: 'Empezar a estimar',
    href: '/room/new',
  },
  join: {
    heading: '¿Tienes una invitación? Únete a una sala',
    label: 'Enlace, número o nombre',
    hint: 'Pega un enlace de invitación o escribe el número de seis cifras de la sala o su nombre.',
    submit: 'Unirse a la sala',
    invalid: 'Eso no es un enlace, número ni nombre de sala. Revísalo e inténtalo de nuevo.',
  },
  back: {
    heading: 'Volver a …',
    all: 'Las salas que has abierto en este dispositivo',
    href: '/room',
  },
  features: {
    table: {
      title: 'Nadie ve un voto antes de la revelación.',
      text: 'Ni siquiera tu navegador. El servidor retiene las cartas de los demás, así que ningún mensaje que recibes las lleva hasta la revelación.',
      proof: {
        before: 'Antes de la revelación: un voto nombra el asiento, nunca la carta',
        more: 'y {count} más, uno por voto',
        after: 'En la revelación: todas las cartas a la vez',
        check:
          'Compruébalo: abre una sala, entra otra vez como una segunda persona desde una ventana privada, abre las herramientas de desarrollo en una, elige en Red el socket /api/ws/… y lee lo que llega mientras la otra vota.',
        window: 'Red: /api/ws',
        captured: 'Capturado de una sala local con este script',
      },
    },
    result: {
      title: 'La dispersión es lo primero que lees.',
      text: 'El resultado se forma junto a la mesa: cómo caen los votos, a qué distancia están y quién votó qué.',
      points: [
        'La dispersión, dibujada en barras',
        'Cada carta, con quién la jugó',
        'El promedio y el valor decidido',
      ],
    },
    phone: {
      title: 'Tus cartas quedan bajo el pulgar.',
      text: 'En el móvil la mesa se pone de pie y tu mano espera abajo.',
      points: [
        'Cartas lo bastante grandes para el pulgar',
        'Los demás quedan en la franja lateral',
        'Revelar y votar de nuevo, al alcance',
      ],
    },
  },
  open: {
    heading: 'Todo el código, abierto.',
    text: 'La sala, el servidor y esta página son públicos bajo la AGPLv3. Lee el código, ejecútalo en tu propio servidor o modifícalo.',
    links: [
      { term: 'Licencia', text: 'AGPLv3', href: '/imprint#license' },
      {
        term: 'Código fuente',
        text: 'github.com/jkrumm/free-planning-poker',
        href: 'https://github.com/jkrumm/free-planning-poker',
      },
      { term: 'Autoalojamiento', text: 'Un solo archivo compose', href: '/self-hosting' },
    ],
    kept: {
      heading: 'Lo que guarda una sala',
      items: [
        'Las rondas jugadas: la carta de cada asiento por número, la dispersión y el valor final.',
        'Su nombre, sus ajustes y sus temas.',
        'Nombres y votos sin revelar, durante seis horas tras el último evento.',
      ],
    },
    never: {
      heading: 'Lo que nunca se guarda',
      items: [
        'Una cuenta, un correo electrónico o una contraseña.',
        'Tu nombre en el historial, que cuenta los asientos por número.',
        'Una cookie, un anuncio o un rastreador de terceros.',
      ],
    },
    privacy: { text: 'Todos los detalles, en la página de privacidad', href: '/privacy' },
  },
  compare: {
    heading: 'Hasta dónde llegan los planes gratuitos.',
    caption: 'Planes gratuitos comparados',
    columns: {
      tool: 'Herramienta',
      account: 'Cuenta',
      rounds: 'Rondas',
      ads: 'Anuncios',
      cookies: 'Cookies',
      seats: 'Personas por sala',
      ahead: 'Nos superan en',
    },
    ours: {
      account: 'Ninguna',
      rounds: 'Sin límite',
      ads: 'Ninguno',
      cookies: 'No ponemos ninguna',
      seats: '30 jugadores',
    },
    tools: {
      kollabe: {
        account: 'Ninguna para unirse',
        rounds: '4 reuniones al mes',
        ads: 'Sin anuncios',
        cookies: 'Sí, Microsoft Clarity',
        seats: '10',
        ahead: 'Jira, GitHub, Azure DevOps y Linear',
      },
      parabol: {
        account: 'Registro para empezar',
        rounds: '10 reuniones al mes',
        ads: 'No se indica',
        cookies: 'Sí, rastreo de terceros',
        seats: 'No se indica por sala',
        ahead: 'Jira, GitHub, GitLab',
      },
      planitpoker: {
        account: 'Opcional',
        rounds: 'Sin límite',
        ads: 'No se indica',
        cookies: 'Cookies de sesión',
        seats: '7',
        ahead: 'Sin límite de jugadores en Premium',
      },
      'planning-poker-online': {
        account: 'Ninguna',
        rounds: '9 rondas por partida',
        ads: 'No se indica',
        cookies: 'Sí, con aviso',
        seats: 'Sin límite',
        ahead: 'Linear, plugin de Jira',
      },
      'planningpoker-live': {
        account: 'Ninguna',
        rounds: '1 crédito por sala',
        ads: 'En los créditos iniciales',
        cookies: 'Sí, Google Analytics',
        seats: 'Sin límite',
        ahead: 'Apps de Zoom, Teams, Meet, Webex',
      },
      scrumpokerplay: {
        account: 'Ninguna',
        rounds: 'No se indica límite',
        ads: 'No se indica',
        cookies: 'Una cookie por sala',
        seats: '50',
        ahead: 'Chat de equipo',
      },
      theplanningpoker: {
        account: 'Ninguna',
        rounds: 'Sin límite',
        ads: 'No se indica',
        cookies: 'Google Analytics, si aceptas',
        seats: '30, con observadores',
        ahead: 'Títulos al final de la sesión',
      },
    },
    footnote: 'Cada celda enlaza la página de la que se leyó, el {day}.',
  },
  questionsTitle: 'Preguntas que hacen los equipos antes de empezar.',
  questions: [
    {
      question: '¿Free Planning Poker es realmente gratis?',
      answer:
        'Sí. Todas las funciones son gratuitas, sin límite de rondas ni de salas y sin anuncios. No hay plan de pago y es de código abierto.',
    },
    {
      question: '¿Necesito una cuenta?',
      answer:
        'No. Abre una sala y comparte el enlace; cada persona escribe un nombre. No se pide nada más.',
    },
    {
      question: '¿Tiene que instalar algo mi equipo?',
      answer: 'No. El enlace se abre en un navegador actual, en un portátil o en un móvil.',
    },
    {
      question: '¿Puedo mantener privada una sala?',
      answer:
        'Sí. Bloquéala con una contraseña. El enlace de invitación la incluye; quien solo tenga el número o el nombre tiene que escribirla.',
    },
    {
      question: '¿Quién ve los votos?',
      answer:
        'Nadie, hasta que se revelan: el servidor retiene cada carta. El historial guarda las cartas por número de asiento, nunca por nombre.',
    },
  ],
  demo: {
    room: 'Equipo Alfa',
    you: 'Tú',
    game: [
      'Corregir la errata del correo de bienvenida',
      'Exportar el informe del sprint como CSV',
      'Iniciar sesión con una cuenta de Google',
    ],
    topic: 'Pago: pagar con una tarjeta guardada',
    queue: ['Exportar el informe del sprint como CSV', 'Modo oscuro para la página de ajustes'],
    topics: {
      result: 'Buscar por número de cliente',
      phone: 'Correos de bienvenida para equipos nuevos',
    },
  },
  band: {
    title: 'Tu próxima estimación empieza aquí.',
    text: 'Un clic, un enlace para compartir, sin cuenta.',
  },
}
