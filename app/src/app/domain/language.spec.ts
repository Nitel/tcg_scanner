import { addEvidence, decideLanguage, languageEvidence, NO_EVIDENCE } from './language';

// Invented sentences in the style of card texts: no real card text is versioned.
const ENGLISH = 'On Play Draw 2 cards from your deck. Up to 1 of your Characters gains +1000.';
const FRENCH = 'Jouée Piochez 2 cartes de votre deck. Jusqu’à 1 de vos Personnages gagne +1000.';

describe('languageEvidence', () => {
  it('counts the words of each language', () => {
    expect(languageEvidence(ENGLISH).en).toBeGreaterThanOrEqual(3);
    expect(languageEvidence(ENGLISH).fr).toBe(0);
    expect(languageEvidence(FRENCH).fr).toBeGreaterThanOrEqual(3);
    expect(languageEvidence(FRENCH).en).toBe(0);
  });

  it('ignores case and accents, and counts a word once', () => {
    expect(languageEvidence('ÉVÉNEMENT événement EVENEMENT')).toEqual({ en: 0, fr: 1 });
  });

  it('does not count words the two languages share', () => {
    expect(languageEvidence('LEADER DECK MAIN DON!! 5000')).toEqual(NO_EVIDENCE);
  });

  it('weighs a printed language mark heavily', () => {
    expect(languageEvidence('BANDAI MADE IN JAPAN FR').fr).toBe(5);
    expect(languageEvidence('BANDAI MADE IN JAPAN EN').en).toBe(5);
  });
});

describe('decideLanguage', () => {
  it('decides when one language clearly dominates', () => {
    expect(decideLanguage({ en: 9, fr: 0 })).toBe('en');
    expect(decideLanguage({ en: 1, fr: 11 })).toBe('fr');
  });

  it('does not guess from thin or mixed evidence', () => {
    expect(decideLanguage(NO_EVIDENCE)).toBeUndefined();
    expect(decideLanguage({ en: 1, fr: 0 })).toBeUndefined();
    expect(decideLanguage({ en: 4, fr: 3 })).toBeUndefined();
    expect(decideLanguage({ en: 3, fr: 3 })).toBeUndefined();
  });

  it('accumulates evidence over several texts', () => {
    const once = languageEvidence('PERSONNAGE');
    expect(decideLanguage(once)).toBeUndefined();
    expect(decideLanguage(addEvidence(once, languageEvidence('Jouée')))).toBe('fr');
  });
});
