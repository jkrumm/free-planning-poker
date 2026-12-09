// The landing page in Spanish: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeEs: ChromeStrings = {
  homeTitle: 'Free Planning Poker | Estimaciones rápidas y sencillas',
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
    'Planning poker gratis para equipos ágiles. Juega una ronda aquí mismo y luego abre una sala para tu equipo: sin cuenta, sin límite de rondas, de código abierto.',
  hero: {
    title: 'Juega una ronda de planning poker',
    description:
      'Tres compañeros ya están sentados. Elige tu carta: nadie la ve hasta que las cuatro cartas se revelan a la vez.',
  },
  game: {
    topicOf: 'Tema {no} de {count}',
    agreed: 'Eso es todo el juego.',
    agreedNext: 'En una sala real, este consenso decide el tema.',
    near: 'Casi de acuerdo.',
    nearNext: 'En una sala real, un clic lo decide.',
    split: 'Todavía no hay acuerdo.',
    splitNext:
      'En una sala real, primero explican la carta más baja y la más alta, y luego todos votan de nuevo.',
    talkNext: 'En una sala real, se habla y se vota de nuevo.',
    noEstimate: 'No hay estimación en esta ronda.',
    start: {
      text: 'Empezar una mesa real',
      href: chromeEs.start.href,
    },
    skip: 'Saltar la ronda: empezar una mesa real',
    note: 'Gratis, de código abierto, sin registro.',
    free: 'Sigue sin registro.',
    next: 'Siguiente tema',
    again: 'Jugar de nuevo',
    sound: 'Sonido',
  },
  languages: 'Idioma',
  start: chromeEs.start,
  join: {
    heading: '¿Tienes un enlace? Únete a una sala',
    label: 'Sala',
    hint: 'Pega un enlace de invitación o escribe el número de seis cifras de la sala o su nombre.',
    submit: 'Unirse a la sala',
    invalid: 'Eso no es un enlace, número ni nombre de sala. Revísalo e inténtalo de nuevo.',
  },
  back: {
    heading: 'Volver a …',
    all: 'Las salas que has abierto en este dispositivo',
    href: '/room',
  },
  round: {
    heading: 'La misma mesa, con tu equipo',
    description: 'Tres pasos desde esta página hasta una estimación decidida.',
    steps: [
      {
        title: 'Empieza una mesa',
        text: 'Un clic te sienta y copia el enlace de invitación.',
      },
      {
        title: 'Comparte el enlace',
        text: 'Tu equipo lo abre y escribe un nombre. Sirve cualquier navegador, también en el móvil.',
      },
      {
        title: 'Vota y revela',
        text: 'Revela cuando todos estén listos, o deja que el último voto inicie una cuenta atrás corta.',
      },
    ],
  },
  open: {
    heading: 'Nada que creer a ciegas',
    description: 'No tenemos logos que enseñarte. Cada afirmación de aquí la puedes comprobar tú.',
    items: [
      {
        claim: 'De código abierto bajo la AGPLv3',
        fact: 'La sala, la API y la configuración de la base de datos son públicas, línea a línea.',
        link: {
          text: 'Código fuente en GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        claim: 'Puedes alojarlo tú',
        fact: 'Un archivo compose arranca la sala, la API y PostgreSQL en tu propio servidor.',
        link: {
          text: 'Autoalojamiento',
          href: '/self-hosting',
        },
      },
      {
        claim: 'Sin cookies y sin banner',
        fact: 'Las visitas las cuenta Umami sin cookies. El historial conoce los asientos por número, nunca por nombre.',
        link: {
          text: 'Privacidad, en palabras claras',
          href: '/privacy',
        },
      },
      {
        claim: 'Ningún voto se ve antes de revelar',
        fact: 'El servidor retiene cada carta, así que ni la pestaña de red del navegador muestra una antes de tiempo.',
        link: {
          text: 'El código que los oculta',
          href: 'https://github.com/jkrumm/free-planning-poker/blob/master/packages/room-core/src/project.ts',
        },
      },
    ],
  },
  free: {
    heading: 'El plan gratuito es todo el producto',
    description: 'Todo, y dónde termina.',
    rows: [
      {
        what: 'Precio',
        detail: 'Gratis, sin periodo de prueba y sin anuncios.',
      },
      {
        what: 'Rondas y salas',
        detail: 'Sin límite en ninguna de las dos.',
      },
      {
        what: 'Personas por sala',
        detail: '30 jugadores, y además 20 espectadores.',
      },
      {
        what: 'Cuentas',
        detail: 'Ninguna. Cada persona escribe un nombre.',
      },
      {
        what: 'Barajas',
        detail:
          'Fibonacci, Fibonacci modificada, tallas de camiseta y potencias de dos, con cartas de abstención y de descanso.',
      },
      {
        what: 'Temas',
        detail:
          'Escríbelos, pega una lista o suelta la exportación CSV de tu herramienta: hasta 200 por sala.',
      },
      {
        what: 'Aún no está',
        detail:
          'Una app para Jira y webhooks a Slack o Teams. La hoja de ruta dice qué viene después.',
      },
      {
        what: 'Quién lo paga',
        detail: 'Su mantenedor, con ayuda de donaciones.',
      },
    ],
    roadmap: {
      text: 'La hoja de ruta',
      href: '/roadmap',
    },
  },
  questionsTitle: 'Preguntas que hacen los equipos antes de empezar',
  questions: [
    {
      question: '¿La ronda de esta página es una sala real?',
      answer:
        'Es la mesa real, con tres bots, jugada en tu navegador. Nada de lo que eliges sale de esta página.',
    },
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
      question: '¿Cuántas personas caben en una sala?',
      answer:
        'Hasta 30 jugadores y 20 espectadores. Quien dirige la reunión puede quedarse como espectador.',
    },
    {
      question: '¿Puedo mantener privada una sala?',
      answer:
        'Sí. Bloquéala con una contraseña. El enlace de invitación la incluye; quien solo tenga el número o el nombre tiene que escribirla.',
    },
    {
      question: '¿Qué registra sobre mí?',
      answer:
        'Las visitas las cuenta Umami sin cookies. Ningún voto, nombre, sala ni contraseña llega nunca a las estadísticas, y el historial conoce los asientos por número.',
    },
  ],
  demo: {
    room: 'Team Alpha',
    you: 'Tú',
    topics: [
      'Corregir la errata del correo de bienvenida',
      'Exportar el informe del sprint como CSV',
      'Iniciar sesión con una cuenta de Google',
    ],
  },
  band: {
    title: 'Trae a tu equipo a la mesa.',
  },
}
