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
  builtWith: 'Hecho con {basalt} y {rollhook}',
  backToTop: 'Volver arriba',
  vs: {
    indexTitle: 'Comparativas',
    href: '/vs',
  },
}

export const landingEs: LandingWords = {
  description:
    'Free-Planning-Poker.com: estima simplemente tus puntos de historia. Comparte un enlace y estima. Sin registro, rondas ilimitadas, código abierto.',
  motion: { pause: 'Pausar el movimiento', play: 'Reanudar el movimiento' },
  hero: {
    mark: 'Free-Planning-Poker.com',
    line: 'Simplemente estima tus puntos de historia',
    text: 'Comparte un enlace y estima. Sin registro, rondas ilimitadas.',
  },
  proof: {
    users: 'Usuarios',
    estimates: 'Estimaciones',
    caption: 'Equipos ágiles de todo el mundo lo adoran',
  },
  start: chromeEs.start,
  join: {
    heading: '¿Te invitaron? Únete a una sala',
    label: 'Enlace, número o nombre',
    hint: 'Pega un enlace de invitación, o escribe el número de seis cifras de la sala o su nombre.',
    submit: 'Unirse a la sala',
    invalid: 'Eso no es un enlace, número ni nombre de sala. Revísalo e inténtalo de nuevo.',
  },
  back: {
    heading: 'Volver a …',
    all: 'Las salas que abriste en este dispositivo',
    href: '/room',
  },
  live: {
    tag: 'Demo en vivo',
    auto: {
      label: 'Demo',
      line: 'Se ejecuta sola hasta que quieras intervenir.',
      take: 'Ocupa un asiento',
    },
  },
  game: {
    topicOf: 'Tema {no} de {count}',
    pick: 'Elige tu carta para votar.',
    agreed: 'Esa es una ronda completa.',
    agreedNext: 'Tu equipo tendrá esta misma mesa, desde cualquier navegador.',
    near: 'Casi de acuerdo.',
    nearNext: 'Decide una carta o vota de nuevo.',
    split: 'Todavía no hay acuerdo.',
    splitNext: 'Primero explican la carta más baja y la más alta, y luego todos votan de nuevo.',
    noEstimate: 'No hay estimación en esta ronda.',
    talkNext: 'Se habla del tema y se vota de nuevo.',
    start: { text: 'Empezar una mesa real', href: chromeEs.start.href },
    skip: 'Saltar la ronda: empezar una mesa real',
    sound: 'Sonido',
  },
  play: { first: 'Ver la ronda', again: 'Verla otra vez' },
  languages: 'Idioma',
  features: {
    title: 'Lo que hace la sala',
    text: 'Una mesa, todo lo que necesita un refinamiento y nada que configurar.',
    result: {
      title: 'La tarjeta de resultado',
      text: 'Quién votó qué carta, la media y quién debe explicar primero.',
    },
    link: {
      title: 'Un enlace reúne al equipo',
      text: 'Sin cuenta. Abre una sala, envía el enlace y todos están dentro.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: 'Barajas para cada equipo',
      text: 'Fibonacci, Fibonacci modificada, tallas de camiseta, potencias de dos o tus propios valores. Cada baraja tiene ? y una carta de descanso.',
      names: ['Fibonacci', 'Modificada', 'Tallas de camiseta', 'Potencias de dos'],
    },
    topics: {
      title: 'Temas, si los quieres',
      text: 'Una ronda no necesita tema. Escribe uno o pega una lista.',
      items: ['Reintentos de pago', 'Factura en PDF', 'Tema sin título'],
    },
    reactions: {
      title: 'Reacciones',
      text: 'Lanza un emoji a un compañero o a la mesa.',
    },
    lock: {
      title: 'Salas con contraseña',
      text: 'Bloquea una sala con contraseña. El enlace de invitación la lleva.',
      label: 'Contraseña',
      sample: 'orbit-4821',
    },
    spectators: {
      title: 'Espectadores',
      text: 'Mira la mesa sin carta. Vuelve a votar en un solo paso.',
    },
    timer: {
      title: 'Temporizador y revelado automático',
      text: 'Las rondas terminan a tiempo y las cartas se giran solas.',
      time: '0:42',
    },
    languages: {
      title: 'Seis idiomas',
      text: 'La sala sigue el idioma del navegador de cada persona.',
    },
  },
  deck: {
    title: 'Crea tu propia baraja',
    text: 'Escribe hasta 20 cartas. Cada carta es un número, o un nombre de hasta 8 caracteres con su número. El número es el que comparan las estadísticas.',
    field: 'Tu propia baraja',
    examples: [
      { name: 'Fruta', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: 'Animales', typed: '🐭=1 🐰=2 🐶=3 🐴=5 🐘=8 🐋=13' },
    ],
  },
  devices: {
    title: 'Funciona en cualquier dispositivo',
    text: 'Móvil, tableta o portátil: la mesa se ajusta a la pantalla, para hasta 30 personas en una sala.',
    figure: '30',
    figureText: 'personas en una mesa',
  },
  tickets: {
    title: 'Integra tu herramienta de planificación',
    text: 'Trae los tickets desde Jira, Linear, Azure DevOps o GitHub, y devuelve las estimaciones.',
    from: 'Tickets de',
    tools: ['Jira', 'Linear', 'Azure DevOps', 'GitHub'],
    in: {
      title: 'Pega o importa',
      text: 'Pega claves o enlaces de tickets, uno por línea, o suelta la exportación CSV de tu herramienta. Cada clave y enlace se queda con su tema.',
      items: [
        'FPP-214 Reintentos de pago',
        'FPP-215 Factura en PDF',
        'FPP-216 Acceso con SSO',
        'FPP-217 Modo oscuro',
      ],
    },
    out: {
      title: 'Copia o exporta',
      text: 'Cada tema con su valor final: cópialo como Markdown o expórtalo como CSV.',
      formats: ['Markdown', 'CSV'],
      rows: [
        { key: 'FPP-214', value: '5' },
        { key: 'FPP-215', value: '3' },
        { key: 'FPP-216', value: '8' },
      ],
    },
    planned: {
      flag: 'Previsto',
      text: 'Las conexiones con Jira y Linear llegarán después del lanzamiento.',
    },
  },
  open: {
    title: 'Código abierto y privacidad',
    text: 'Cada línea es pública en GitHub. Sin cuenta, sin anuncios, no ponemos cookies, y ninguna carta sale del servidor antes de la revelación.',
    items: [
      {
        icon: 'code',
        title: 'Código abierto',
        text: 'El código está en GitHub, con licencia AGPL-3.0.',
      },
      {
        icon: 'map',
        title: 'Autoalojamiento',
        text: 'Aloja tu propia copia en tu propio servidor.',
      },
      { icon: 'user', title: 'Sin cuenta', text: 'Abre una sala y comparte el enlace.' },
      {
        icon: 'cookie',
        title: 'No ponemos cookies',
        text: 'Nada que aceptar, así que no hay aviso.',
      },
      {
        icon: 'eye',
        title: 'Votos ocultos',
        text: 'Ninguna carta sale del servidor antes de la revelación.',
      },
      { icon: 'ban', title: 'Sin anuncios', text: 'Nada en la página vende tu atención.' },
    ],
    links: [
      { text: 'Código fuente en GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: 'Autoalojamiento', href: '/self-hosting' },
      { text: 'Política de privacidad', href: '/privacy' },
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
    title: 'Ponte en contacto',
    text: 'Comentarios, una pregunta o una función que echas de menos: leo cada mensaje.',
    ways: [
      {
        icon: 'mail',
        text: 'Escríbeme',
        note: 'El formulario de contacto, respondido por mí',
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
        note: 'Lo que sale a continuación y lo que acaba de salir',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Planes gratuitos comparados',
    columns: {
      tool: 'Herramienta',
      account: 'Cuenta',
      rounds: 'Rondas',
      ads: 'Anuncios',
      cookies: 'Cookies',
      seats: 'Personas por sala',
    },
    ours: {
      account: 'Ninguna',
      rounds: 'Sin límite',
      ads: 'Ninguno',
      cookies: 'No ponemos ninguna',
      seats: '30 personas',
    },
    tools: {
      kollabe: {
        account: 'Ninguna para unirse',
        rounds: '4 reuniones al mes',
        ads: 'Sin anuncios',
        cookies: 'Sí, Microsoft Clarity',
        seats: '10',
      },
      parabol: {
        account: 'Registro para empezar',
        rounds: '10 reuniones al mes',
        ads: 'No se indica',
        cookies: 'Sí, rastreo de terceros',
        seats: 'No se indica por sala',
      },
      planitpoker: {
        account: 'Opcional',
        rounds: 'Sin límite',
        ads: 'No se indica',
        cookies: 'Cookies de sesión',
        seats: '7',
      },
      'planning-poker-online': {
        account: 'Ninguna',
        rounds: '9 rondas por partida',
        ads: 'No se indica',
        cookies: 'Sí, con aviso',
        seats: 'Sin límite',
      },
      'planningpoker-live': {
        account: 'Ninguna',
        rounds: '1 crédito por sala',
        ads: 'En los créditos iniciales',
        cookies: 'Sí, Google Analytics',
        seats: 'Sin límite',
      },
      scrumpokerplay: {
        account: 'Ninguna',
        rounds: 'Sin límite indicado',
        ads: 'No se indica',
        cookies: 'Una cookie por sala',
        seats: '50',
      },
      theplanningpoker: {
        account: 'Ninguna',
        rounds: 'Sin límite',
        ads: 'No se indica',
        cookies: 'Google Analytics, si aceptas',
        seats: '30, con observadores',
      },
    },
  },
  demo: {
    room: 'Equipo Alfa',
    you: 'Tú',
    game: [
      'Errata en el correo de bienvenida',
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
    title: 'Comparte un enlace y estima',
    text: 'Sin registro, rondas ilimitadas, código abierto.',
  },
}
