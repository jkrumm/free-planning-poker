import type { GuideWords } from './strings.guide.en.ts'

export const guideEs: GuideWords = {
  topic: 'Checkout: pagar con una tarjeta guardada',
  team: ['Mara', 'Friederike', 'Aiko', 'Jonas', 'Pål', 'Luis', 'Zoë'],
  round: {
    label: 'La mesa en cada paso de la ronda',
    quotes: [
      {
        name: 'Friederike',
        card: '3',
        text: 'La tarjeta la guarda el proveedor de pagos. Solo añadimos un botón.',
      },
      {
        name: 'Pål',
        card: '13',
        text: 'Guardamos los números de tarjeta nosotros, cifrados y auditados.',
      },
    ],
  },
  hidden: {
    legend: 'Cómo empieza la ronda',
    hidden: 'Nadie dijo un número',
    said: 'Mara dijo 5',
    hiddenResult: 'De 3 a 13. Dos personas tienen algo que explicar.',
    saidResult: 'De 5 a 8. Parece que todos están de acuerdo.',
    note: 'Un ejemplo con votos inventados.',
  },
  wheel: {
    label: 'Respuesta mediana tras dos números de la rueda',
    stopped: 'Rueda',
    answer: 'Mediana',
    note: 'Dos grupos, dos números en la rueda',
    source: 'Tversky y Kahneman, 1974.',
    groups: [
      { number: 10, answer: 25 },
      { number: 65, answer: 45 },
    ],
  },
  agreement: {
    label: 'Rondas en las que todos eligieron la misma carta, según el número de votantes',
    voters: '{from} a {to}',
  },
  cards: {
    label: 'Con qué frecuencia se eligió cada carta Fibonacci',
    note: 'Con qué frecuencia se eligió cada carta, en {votes} votos',
  },
  period: 'Nuestras propias salas, {period}.',
  periodSpan: 'del {from} al {to}',
  dates: {
    label: 'Puntos que quedan tras cada sprint, al ritmo reciente más lento y más rápido',
    left: 'Quedan {points} puntos',
    fast: '{points} por sprint',
    slow: '{points} por sprint',
    sprint: 'Sprint {number}',
    range: 'Listo en el sprint {from} o {to}',
    note: 'Un ejemplo.',
    points: 84,
    slowest: 18,
    fastest: 24,
  },
  sheet: {
    title: 'Planning poker, primera sesión',
    box: '☐',
    copy: 'Copiar la hoja',
    copied: 'Copiada',
  },
  start: {
    title: 'Tu sala',
    text: 'Abre una y pega su enlace en la misma convocatoria.',
  },
  questions: 'Preguntas',
}
