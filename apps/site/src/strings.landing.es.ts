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
    'Planning poker gratis para equipos ágiles: abre una sala, comparte el enlace y estima en equipo los puntos de historia. Sin cuenta, sin límite de rondas y de código abierto.',
  languages: 'Idioma',
  hero: {
    eyebrow: 'Planning poker gratis y de código abierto',
    title: 'Estima en equipo, con asiento en segundos',
    description:
      'Abre una sala, comparte el enlace y vota. Sin cuenta, sin límite de rondas, y nadie ve una carta antes de revelarlas.',
    figure:
      'Una sala en marcha: seis personas votan, las cartas muestran una dispersión de 3 a 13 y la segunda ronda coincide en 5.',
  },
  start: {
    text: 'Empezar a estimar',
    href: '/room/new',
  },
  join: {
    heading: 'Unirse a una sala',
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
  claims: {
    heading: 'Cinco promesas que puedes comprobar',
    description: 'Cada una se cumple por cómo está construido el producto, no por un ajuste.',
    items: [
      {
        claim: 'De esta página a un asiento en menos de 10 segundos',
        fact: 'Un clic en «Empezar a estimar», un campo para el nombre, sin cuenta y sin ningún diálogo en medio.',
      },
      {
        claim: 'Sin límite de rondas ni de salas, y sin anuncios',
        fact: 'Rondas y salas ilimitadas y 30 jugadores por sala, cuando los planes gratuitos de otros se quedan entre 7 y 10. Nada es de pago.',
      },
      {
        claim: 'Nadie ve un voto antes de revelarlo',
        fact: 'Ni siquiera en la pestaña de red del navegador: el servidor retiene cada carta hasta que se revela.',
      },
      {
        claim: 'Sin cuenta, sin cookies, sin banner y sin ningún nombre en ningún registro',
        fact: 'Las visitas las cuenta Umami sin cookies. El historial conoce los asientos por número, nunca por nombre.',
      },
      {
        claim: 'Recargar nunca te cuesta tu asiento ni tu voto',
        fact: 'Tampoco un móvil en reposo ni una nueva versión del servidor: tu asiento te espera.',
      },
    ],
  },
  features: {
    heading: 'El producto real, en marcha',
    description:
      'Cada recuadro es la propia mesa del producto en una sala simulada, sin nada grabado: ni vídeo ni capturas.',
    reveal: {
      title: 'Al revelar se ve la dispersión',
      text: 'Las cartas se giran en una sola ola y el resultado muestra cada carta con quién la jugó, así que la dispersión es lo primero que lees.',
    },
    decks: {
      title: 'Una baraja para cada equipo',
      text: 'Fibonacci, Fibonacci modificada, tallas de camiseta y potencias de dos. Las tallas de camiseta se corresponden con números de Fibonacci, así que todos los resultados se pueden comparar.',
      switch: 'Baraja',
      names: {
        fibonacci: 'Fibonacci',
        'modified-fibonacci': 'Modificada',
        't-shirt': 'Camiseta',
        'powers-of-two': 'Potencias de 2',
      },
    },
    grow: {
      title: 'De 3 a 30 asientos',
      text: 'La mesa pasa a asientos más pequeños cuando la sala se llena, y un asiento ausente nunca frena la revelación.',
    },
    insights: {
      title: 'Estadísticas de cada ronda',
      text: 'Una sala de ejemplo con doce temas: cuántas veces hubo consenso y en qué cartas se fijó, calculado a partir de sus rondas.',
      agreed: '{agreed} de {rounds}',
      summary: '{label}: {value}',
      topics: '{count, plural, one {# tema} many {# de temas} other {# temas}}',
    },
    invite: {
      title: 'Una sala bloqueada, un enlace',
      text: 'Bloquea una sala con una contraseña. El enlace de invitación la lleva incluida, así que quien tenga el enlace entra directamente.',
    },
  },
  round: {
    heading: 'Cómo es una ronda',
    description: 'Cuatro pasos desde esta página hasta una estimación decidida.',
    step: '{no}. {title}',
    steps: [
      {
        title: 'Abre una sala',
        text: '«Empezar a estimar» te sienta al momento y copia el enlace de invitación.',
      },
      {
        title: 'Comparte el enlace',
        text: 'Tu equipo lo abre y escribe un nombre. Sin cuenta y sin aplicación.',
      },
      {
        title: 'Vota',
        text: 'Cada persona elige una carta. Nadie ve las cartas de otros hasta que se revelan.',
      },
      {
        title: 'Revela y decide',
        text: 'Si hay consenso, el tema queda decidido solo. Si no, se indica quién votó más bajo y más alto, y con un clic se fija el valor o se vota de nuevo.',
      },
    ],
  },
  open: {
    heading: 'Código abierto, y puedes alojarlo tú',
    text: 'Free Planning Poker es de código abierto bajo la AGPLv3. La sala, la API y la base de datos funcionan desde un solo archivo compose en tu propio servidor.',
    repository: {
      text: 'Código fuente en GitHub',
      href: 'https://github.com/jkrumm/free-planning-poker',
    },
    selfHosting: {
      text: 'Autoalojamiento con un archivo compose',
      href: '/self-hosting',
    },
    licence: {
      text: 'La licencia',
      href: '/imprint#license',
    },
  },
  questionsTitle: 'Preguntas que hacen los equipos antes de empezar',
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
      question: '¿Cuántas personas caben en una sala?',
      answer:
        'Hasta 30 jugadores y 20 espectadores. Quien dirige la reunión puede quedarse como espectador.',
    },
    {
      question: '¿Puede alguien ver mi voto antes de revelarlo?',
      answer:
        'No. El servidor mantiene oculta cada carta hasta que se revela, así que ni la pestaña de red del navegador muestra el voto de otra persona.',
    },
    {
      question: '¿Puedo mantener privada una sala?',
      answer:
        'Sí. Bloquéala con una contraseña. El enlace de invitación la incluye; quien solo tenga el número o el nombre tiene que escribirla.',
    },
    {
      question: '¿Podemos ejecutarlo en nuestro propio servidor?',
      answer:
        'Sí. Un archivo compose arranca la sala, la API y PostgreSQL. La página de autoalojamiento recoge los comandos.',
    },
    {
      question: '¿Qué registra sobre mí?',
      answer:
        'Las visitas las cuenta Umami sin cookies. Ningún voto, nombre, sala ni contraseña llega nunca a las estadísticas, y el historial conoce los asientos por número.',
    },
  ],
  demo: {
    room: 'Equipo Alfa',
    topic: 'Pago: pagar con una tarjeta guardada',
    queue: ['Exportar el informe del sprint como CSV', 'Modo oscuro para la página de ajustes'],
    topics: {
      reveal: 'Buscar por número de cliente',
      grow: 'Planificación trimestral: equipo de pagos',
      decks: 'Correos de bienvenida para equipos nuevos',
      invite: 'Notas de la versión en la aplicación',
    },
    slug: 'team-alpha',
    password: 'orbit-42',
  },
  band: {
    title: 'Tu próxima estimación empieza aquí',
    text: 'Un clic, un enlace para compartir, sin cuenta.',
  },
}
