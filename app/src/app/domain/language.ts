export type Language = 'en' | 'fr';

/** How many language-specific words (or printed marks) a text contains, per language. */
export interface LanguageEvidence {
  readonly en: number;
  readonly fr: number;
}

export const NO_EVIDENCE: LanguageEvidence = { en: 0, fr: 0 };

/** Common words of each language, without the ones the two share (`DECK`, `MAIN`, `LEADER`…). */
const ENGLISH = [
  'YOUR',
  'YOU',
  'MAY',
  'UP',
  'THE',
  'OF',
  'THIS',
  'TURN',
  'DURING',
  'CARD',
  'CARDS',
  'CHARACTER',
  'CHARACTERS',
  'EVENT',
  'STAGE',
  'COUNTER',
  'TRIGGER',
  'PLAY',
  'ATTACK',
  'OPPONENT',
  'COST',
  'POWER',
  'LESS',
  'ONCE',
  'ACTIVATE',
  'WHEN',
  'THAT',
  'WITH',
  'FROM',
];
const FRENCH = [
  'VOTRE',
  'VOS',
  'VOUS',
  'POUVEZ',
  'JUSQU',
  'POUR',
  'TOUR',
  'CARTE',
  'CARTES',
  'DES',
  'DU',
  'LES',
  'CONTRE',
  'PERSONNAGE',
  'PERSONNAGES',
  'EVENEMENT',
  'LIEU',
  'JOUEE',
  'DECLENCHEMENT',
  'ATTAQUE',
  'ADVERSE',
  'DEFAUSSE',
  'PUISSANCE',
  'COUT',
  'AYANT',
  'MOINS',
  'FOIS',
  'DESSUS',
  'VIE',
  'PRINCIPALE',
  'ACTIVATION',
];

/** A language mark printed by the manufacturer, such as `MADE IN JAPAN FR`, outweighs words. */
const MARK_WEIGHT = 5;
const MIN_EVIDENCE = 2;
/** The winning language needs this many times the evidence of the other. */
const DOMINANCE = 3;

/** Evidence found in one OCR text. Accents and case are ignored. */
export function languageEvidence(text: string): LanguageEvidence {
  const plain = text.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
  const words = new Set(plain.match(/[A-Z]+/g) ?? []);
  const count = (list: readonly string[]): number => list.filter((w) => words.has(w)).length;
  const mark = /MADE IN JAPAN\W{0,3}(EN|FR)\b/.exec(plain)?.[1];
  return {
    en: count(ENGLISH) + (mark === 'EN' ? MARK_WEIGHT : 0),
    fr: count(FRENCH) + (mark === 'FR' ? MARK_WEIGHT : 0),
  };
}

export function addEvidence(a: LanguageEvidence, b: LanguageEvidence): LanguageEvidence {
  return { en: a.en + b.en, fr: a.fr + b.fr };
}

/** `undefined` when the evidence is too thin or too mixed: a guess would be worse. */
export function decideLanguage({ en, fr }: LanguageEvidence): Language | undefined {
  const winner: Language = fr > en ? 'fr' : 'en';
  const [win, lose] = winner === 'fr' ? [fr, en] : [en, fr];
  return win >= MIN_EVIDENCE && win >= DOMINANCE * lose ? winner : undefined;
}
