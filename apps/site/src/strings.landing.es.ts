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
    analytics: {
      text: 'Analytics',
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
  motion: { pause: 'Pausar el movimiento', play: 'Reanudar el movimiento' },
  hero: {
    title: 'Free Planning Poker',
    text: 'Estima puntos de historia con tu equipo en segundos. Sin registro, sin anuncios y de código abierto.',
    hint: 'Elige una carta abajo y juega una ronda con tres compañeros.',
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
    title: 'Lo que hace la sala',
    text: 'Todo lo que necesita un refinamiento, de la primera carta a la exportación CSV.',
    result: {
      title: 'La tarjeta de resultado',
      text: 'Quién jugó cada carta, la media y quién debería explicar primero.',
    },
    phone: {
      title: 'Lista para el móvil',
      text: 'Una mesa real en un móvil: elige una carta y juega una ronda aquí mismo.',
    },
    tracker: {
      title: 'Temas desde tu tracker',
      text: 'Pega claves de tickets o enlaces, o importa el CSV de Jira, Linear, GitHub o Azure DevOps. La sala conserva cada clave y enlace.',
      items: [
        'FPP-214 Reintentos de pago',
        'FPP-215 Factura en PDF',
        'FPP-216 Acceso con SSO',
        'FPP-217 Modo oscuro',
      ],
      note: 'Los resultados salen copiándolos: Markdown o CSV.',
      link: { text: 'Cómo se añaden temas', href: '/docs/topics' },
    },
    reactions: { title: 'Reacciones', text: 'Lanza un emoji a un compañero o a la mesa.' },
    lock: {
      title: 'Salas con contraseña',
      text: 'Bloquea una sala con contraseña. El enlace de invitación la lleva.',
      label: 'Contraseña',
    },
    decks: {
      title: 'Barajas flexibles',
      text: 'Fibonacci, tallas de camiseta, potencias de dos o tus propias cartas.',
      names: ['Fibonacci', 'Tallas de camiseta', 'Potencias de dos'],
    },
    more: [
      {
        time: '0:42',
        title: 'Temporizador y autorrevelado',
        text: 'Las rondas acaban a tiempo y las cartas se giran solas.',
      },
      { title: 'Espectadores', text: 'Mira la mesa sin carta.' },
      { title: 'Fijar un valor', text: 'Cierra la estimación del tema.' },
      { title: 'Estadísticas', text: 'Rondas, consenso y dispersión por sesión.' },
      {
        title: 'Exportar y copiar',
        text: 'Copia el resumen como Markdown o expórtalo como CSV.',
      },
    ],
    languages: {
      title: 'Seis idiomas',
      text: 'La sala sigue el idioma del navegador de cada persona.',
    },
  },
  privacy: {
    title: 'Tu privacidad, protegida',
    text: 'Sin cuenta, sin anuncios, no ponemos cookies, y ninguna carta sale del servidor antes de la revelación.',
    policy: { text: 'Política de privacidad', href: '/privacy' },
    source: { text: 'Código en GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
    items: [
      { icon: 'user', title: 'Sin registro', text: 'Abre una sala y comparte el enlace.' },
      {
        icon: 'cookie',
        title: 'No ponemos cookies',
        text: 'Nada que aceptar, así que no hay aviso.',
      },
      { icon: 'ban', title: 'Sin anuncios', text: 'Nada en la página vende tu atención.' },
      {
        icon: 'eye',
        title: 'Votos ocultos',
        text: 'Ninguna carta sale del servidor antes de la revelación.',
      },
      { icon: 'code', title: 'Código abierto', text: 'Cada línea está publicada en GitHub.' },
    ],
  },
  guide: {
    title: 'Guía de planning poker',
    text: 'Cómo los puntos de historia y el planning poker ayudan a un equipo a acordar una estimación.',
    link: { text: 'Leer la guía', href: '/guide' },
    chapters: [
      { text: 'Una ronda, paso a paso', href: '/guide#a-planning-poker-round-step-by-step' },
      { text: 'Barajas y escalas', href: '/guide#decks-and-scales' },
      {
        text: 'Puntos de historia, y por qué no horas',
        href: '/guide#story-points-and-why-not-hours',
      },
      { text: 'Qué significa una dispersión', href: '/guide#what-a-spread-means' },
      { text: 'Planning poker en remoto', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: 'Escríbenos',
    text: 'Comentarios, una pregunta o una función que echas en falta: leemos cada mensaje.',
    ways: [
      {
        icon: 'mail',
        text: 'Enviar un mensaje',
        note: 'El formulario de contacto, responde una persona',
        href: '/contact',
      },
      {
        icon: 'code',
        text: 'Abrir un issue',
        note: 'Un error o una función, en GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'Ver la hoja de ruta',
        note: 'Lo próximo y lo que acaba de salir',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Planes gratuitos comparados',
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
  close: {
    title: 'Tu próxima estimación empieza aquí',
    text: 'Un clic, un enlace para compartir.',
  },
}
