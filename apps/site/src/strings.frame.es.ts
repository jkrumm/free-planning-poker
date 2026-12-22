// The frame and the article pages in Spanish, in the terms of docs/v9/glossary-i18n.md (tú-form, no vosotros). The header and
// footer words are the Spanish landing page's (strings.landing.es.ts).
import type { ArticleWords } from './strings.frame.ts'

export const article: ArticleWords = {
  titleSuffix: ' | Free Planning Poker',
  questionsHeading: 'Preguntas',
  updatedLabel: 'Actualizado',
  byline: { author: 'Por {name}', readingTime: '{minutes} min de lectura' },
  onThisPage: 'En esta página',
  breadcrumbHome: 'Inicio',
  sectionNames: {
    guides: 'Guías',
    glossary: 'Glosario',
    vs: 'Comparativas',
    blog: 'Blog',
    docs: 'Documentación',
  },
  relatedTerms: 'Términos relacionados',
  inTheGuide: 'En la guía',
  moreGuides: 'Profundiza',
  pillarGuide: 'Planning poker explicado: la guía',
  article: {
    guideNav: 'Guía',
    startHere: 'Empieza aquí',
    draft: 'Borrador',
    guidesDescription:
      'La guía de planning poker y las páginas que profundizan: qué baraja usar, puntos de historia u horas, qué significa una dispersión amplia, equipos remotos y grandes.',
    blogTitle: 'Blog',
    blogDescription:
      'Artículos sobre cómo jugar al planning poker en equipo y sobre lo que cambia en Free Planning Poker.',
    blogHeading: 'Notas sobre estimar en equipo',
    guidesHeading: 'Guías de planning poker',
    glossaryHeading: 'Glosario de planning poker',
    vsHeading: 'Free Planning Poker en comparación',
    action: 'Abre una sala, envía el enlace y vota.',
    readNext: 'Sigue leyendo',
    breadcrumb: 'Ruta de navegación',
    figures: {
      split: 'Una ronda sin acuerdo: 3, 5, 8 y 13 revelados.',
      agreement: 'Consenso: los 24 jugadores jugaron el 8.',
      result: 'La tarjeta de resultado de una ronda.',
      voting: 'Una ronda en curso: han votado cuatro de ocho jugadores.',
    },
  },
  docs: {
    contributors:
      '¿Trabajas en el código? Los documentos para colaboradores están en el repositorio (en inglés).',
    contributorsHref: 'https://github.com/jkrumm/free-planning-poker/blob/master/docs/README.md',
    neighboursLabel: 'Más páginas',
    previous: 'Anterior',
    next: 'Siguiente',
    all: 'Todas las páginas',
  },
  search: {
    label: 'Buscar',
    placeholder: 'Buscar en documentación, guías y artículos',
    closeLabel: 'Cerrar la búsqueda',
    allLabel: 'Todo',
    typeLabels: {
      docs: 'Documentación',
      guide: 'Guías',
      blog: 'Blog',
      glossary: 'Glosario',
      vs: 'Comparativas',
    },
    emptyLabel: 'Ninguna página coincide.',
    resultsLabel: 'Resultados',
    loadingLabel: 'Buscando',
    errorLabel: 'No se pudo cargar la búsqueda.',
  },
  vs: {
    ourName: 'Free Planning Poker',
    here: 'Aquí',
    toolSite: 'Sitio propio de {tool}',
    href: '/vs',
    indexTitle: 'Comparativas',
    indexDescription:
      'Las herramientas con las que los equipos nos comparan: un límite de cada una según su propia página, con fecha y enlace, junto al nuestro.',
    checked: 'Comprobado el {day}',
    checkedNote:
      'Cada dato sobre {tool} que sigue se leyó en el día indicado, en la propia página de {tool}, y cada fila enlaza esa página. La columna de Free Planning Poker describe la versión 9.0.0.',
    caption: 'Lo que {tool} dice de sí mismo y lo que hace Free Planning Poker en el mismo punto',
    topicHeading: 'Tema',
    aheadHeading: 'Ventaja',
    aheadLabel: 'Ventaja:',
    even: 'Igualados',
    readOn: 'Leído el',
  },
  languages: 'Idiomas',
  glossaryIndex: {
    title: 'Glosario',
    description:
      'Definiciones breves de los términos que un equipo consulta al estimar: puntos de historia, sucesión de Fibonacci, dispersión, consenso y más.',
  },
  feed: {
    title: 'Blog de Free Planning Poker',
    description: 'Artículos del proyecto Free Planning Poker.',
  },
}
