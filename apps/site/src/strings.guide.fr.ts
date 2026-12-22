import type { GuideWords } from './strings.guide.en.ts'

export const guideFr: GuideWords = {
  topic: 'Paiement : payer avec une carte enregistrée',
  team: ['Mara', 'Friederike', 'Aiko', 'Jonas', 'Pål', 'Luis', 'Zoë'],
  round: {
    label: 'La table à chaque étape du tour',
    quotes: [
      {
        name: 'Friederike',
        card: '3',
        text: 'Le prestataire de paiement garde la carte. Nous ajoutons un bouton.',
      },
      {
        name: 'Pål',
        card: '13',
        text: 'Nous stockons nous-mêmes les numéros de carte, chiffrés et audités.',
      },
    ],
  },
  hidden: {
    legend: 'Comment commence le tour',
    hidden: 'Personne n’a dit de nombre',
    said: 'Mara a dit 5',
    hiddenResult: 'De 3 à 13. Deux personnes ont quelque chose à expliquer.',
    saidResult: 'De 5 à 8. On dirait que tout le monde est d’accord.',
    note: 'Un exemple avec des votes inventés.',
  },
  wheel: {
    label: 'Réponse médiane après deux nombres de la roue',
    stopped: 'Roue',
    answer: 'Médiane',
    note: 'Deux groupes, deux nombres sur la roue',
    source: 'Tversky et Kahneman, 1974.',
    groups: [
      { number: 10, answer: 25 },
      { number: 65, answer: 45 },
    ],
  },
  agreement: {
    label: 'Tours où tout le monde a choisi la même carte, selon le nombre de votants',
    voters: '{from} à {to}',
  },
  cards: {
    label: 'Fréquence de chaque carte Fibonacci',
    note: 'Fréquence de chaque carte, sur {votes} votes',
  },
  period: 'Nos propres salles, {period}.',
  periodSpan: 'du {from} au {to}',
  dates: {
    label: 'Points restants après chaque sprint, au rythme récent le plus lent et le plus rapide',
    left: '{points} points restants',
    fast: '{points} par sprint',
    slow: '{points} par sprint',
    sprint: 'Sprint {number}',
    range: 'Terminé au sprint {from} ou {to}',
    note: 'Un exemple.',
    points: 84,
    slowest: 18,
    fastest: 24,
  },
  sheet: {
    title: 'Planning poker, première séance',
    box: '☐',
    copy: 'Copier la fiche',
    copied: 'Copiée',
  },
  start: {
    title: 'Votre salle',
    text: 'Ouvrez-en une et collez son lien dans la même invitation.',
  },
  questions: 'Questions',
}
