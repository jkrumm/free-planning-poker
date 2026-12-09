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
    'Planning poker gratis para equipos ágiles: abre una mesa, comparte el enlace, vota en secreto y revela en conjunto. Sin cuenta, sin límite de rondas, de código abierto.',
  hero: {
    eyebrow: 'Planning poker gratis y de código abierto',
    title: 'La estimación en la que todo tu equipo coincide',
    description:
      'Para equipos remotos e híbridos, directamente en el navegador. Juega una ronda abajo para ver cómo va.',
    noSignup: 'Sin registro.',
  },
  play: {
    label: 'Una mesa de demostración para jugar',
    turn: 'Te toca: elige tu carta.',
    voted: 'Todos han votado. Da la vuelta a las cartas con «{reveal}».',
    spread: 'Muy separados. Coméntenlo y luego voten de nuevo.',
    second: 'Segunda ronda, después de hablar. Elige tu carta otra vez.',
    agreed: 'Dos rondas, una estimación.',
    apart: 'Siguen sin acuerdo. En una mesa real, el equipo hablaría una vez más.',
    replay: 'Jugar de nuevo',
  },
  languages: 'Idioma',
  start: {
    text: 'Abrir una mesa',
    href: '/room/new',
  },
  join: {
    door: 'Unirse a una mesa',
    label: 'Enlace, número o nombre',
    hint: 'Pega un enlace de invitación o escribe el número de seis cifras de la sala o su nombre.',
    submit: 'Unirse a la sala',
    invalid: 'Eso no es un enlace, número ni nombre de sala. Revísalo e inténtalo de nuevo.',
  },
  back: {
    heading: 'Volver a',
    all: 'Tus salas en este dispositivo',
    href: '/room',
  },
  walk: {
    heading: 'Una ronda, de principio a fin',
    steps: [
      {
        title: 'Invitar',
        text: 'Abre una mesa y ya estás sentado, con el enlace de invitación ya copiado. Pégalo en el chat de tu equipo.',
      },
      {
        title: 'Votar',
        text: 'Todos eligen una carta en secreto. La mesa muestra quién ha votado, nunca qué, hasta que cae la última carta.',
      },
      {
        title: 'Revelar',
        text: 'Las cartas se giran a la vez y la mesa muestra su media. Cuando todas las cartas coinciden, el tema queda decidido.',
      },
    ],
    more: {
      text: 'Cada paso de una ronda en la documentación',
      href: '/docs/rounds',
    },
  },
  hidden: {
    heading: 'Por qué las cartas quedan boca abajo',
    text: 'El primer número dicho en voz alta arrastra cada estimación que viene después. Las cartas ocultas mantienen cada estimación como tuya, así que la revelación muestra lo que el equipo piensa de verdad.',
    loud: {
      label: 'Dicho en voz alta',
      note: 'Todos siguen al primer número.',
    },
    down: {
      label: 'Jugado boca abajo',
      note: 'Dos personas vieron algo que a los demás se les escapó.',
    },
    server:
      'Oculto es oculto: el servidor retiene cada carta hasta la revelación, así que ni la pestaña de red de un navegador muestra un voto antes de tiempo.',
  },
  trust: {
    heading: 'Datos que puedes comprobar',
    items: [
      {
        label: 'Licencia',
        fact: 'AGPLv3',
        text: 'Código abierto, cada línea: la sala, la API y esta página.',
        link: {
          text: 'Código fuente en GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        label: 'Tus datos',
        fact: 'Sin cookies',
        text: 'Umami cuenta las visitas sin usarlas. El historial conoce los asientos por número, nunca por nombre.',
        link: {
          text: 'Qué se guarda',
          href: '/privacy',
        },
      },
      {
        label: 'Idiomas',
        fact: 'Seis idiomas',
        text: 'La sala habla inglés, alemán, español, francés, chino y portugués de Brasil.',
        link: {
          text: 'Idiomas en la sala',
          href: '/docs/languages',
        },
      },
      {
        label: 'Alojamiento',
        fact: 'Un archivo compose',
        text: 'Ejecuta la sala, la API y PostgreSQL en un servidor propio.',
        link: {
          text: 'Alojamiento propio',
          href: '/self-hosting',
        },
      },
    ],
  },
  depth: {
    heading: 'Hecho para la planificación real de sprints',
    description: 'Lo que un equipo necesita después de la primera ronda.',
    items: [
      {
        title: 'Todas las barajas habituales',
        text: 'Fibonacci, Fibonacci modificada, tallas de camiseta y potencias de dos. Las tallas se asignan a números, así que todo resultado se puede comparar.',
      },
      {
        title: 'Asientos para todo el equipo',
        text: 'Los asientos se hacen más pequeños a medida que la mesa se llena, los espectadores miran sin votar y quien está ausente nunca retrasa la revelación.',
      },
      {
        title: 'Una cola de temas',
        text: 'Pon en fila los temas del sprint, y un clic lleva la mesa al siguiente tema.',
      },
      {
        title: 'Cómodo en el móvil',
        text: 'La mesa se pone en vertical, con tu mano abajo, al alcance del pulgar.',
      },
      {
        title: 'Estadísticas de tus rondas',
        text: 'Con qué frecuencia la sala llegó a un acuerdo, qué cartas ganaron y cuánto se separaron las cartas.',
      },
      {
        title: 'Un asiento que espera',
        text: 'Recargar, un móvil en reposo o una nueva versión del servidor nunca te cuestan tu asiento ni tu voto.',
      },
    ],
  },
  free: {
    heading: 'Gratis, y dónde termina',
    description: 'Todos los equipos reciben la misma mesa. Estos son sus límites, todos.',
    rows: [
      {
        what: 'Precio',
        limit: 'Nada. No hay plan de pago.',
      },
      {
        what: 'Rondas y salas',
        limit: 'Sin límite',
      },
      {
        what: 'Jugadores',
        limit: '{players} por sala, más {spectators} espectadores',
      },
      {
        what: 'Temas en la cola',
        limit: 'Hasta {topics} a la vez',
      },
      {
        what: 'Integración con gestores',
        limit: 'Ninguna. Pega una lista o una exportación CSV en la cola.',
      },
    ],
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
    room: 'Equipo Alfa',
    topic: 'Buscar por número de cliente',
    queue: ['Exportar el informe del sprint como CSV', 'Modo oscuro para la página de ajustes'],
    you: 'Tú',
    slug: 'team-alpha',
  },
  band: {
    title: 'Tu próxima estimación empieza en esta mesa',
    figure: 'La mesa del principio de la página, tras la segunda ronda.',
  },
}
