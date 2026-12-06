import type { CameraFailure } from '../application/ports/camera.port';
import type { JournalEntry } from '../domain/journal';
import type { Language } from '../domain/language';

const LANGUAGE_LABELS: Record<Language, string> = { en: 'EN', fr: 'FR' };

/** Unknown language: shown with a question mark. */
export const languageLabel = (language: Language | undefined): string =>
  language ? LANGUAGE_LABELS[language] : '?';

export const FAILURE_MESSAGES: Record<CameraFailure, string> = {
  'permission-denied':
    'Accès à la caméra refusé. Autorisez la caméra dans les paramètres de l’application, puis réessayez.',
  unavailable: 'Caméra indisponible : absente ou utilisée par une autre application.',
  unknown: 'Impossible de démarrer la caméra.',
};

/** One line of the journal: time, what changed, and what the reading saw. */
export function describeEntry(entry: JournalEntry): string {
  const time = new Date(entry.at).toLocaleTimeString('fr-FR');
  const language = languageLabel(entry.language);
  if (entry.kind === 'corrected') {
    const what = entry.cardNumber ? `${entry.cardNumber} ${language}` : 'illisible';
    return `${time} · correction ${entry.change && entry.change > 0 ? '+1' : '−1'} : ${what}`;
  }
  if (entry.kind === 'unreadable')
    return `${time} · illisible après ${entry.attempts ?? '?'} essais`;
  const evidence = entry.evidence
    ? `, indices EN ${entry.evidence.en} / FR ${entry.evidence.fr}`
    : '';
  return `${time} · ${entry.cardNumber} ${language} · ${entry.reads ?? '?'} lectures, ${entry.attempts ?? '?'} essais${evidence}`;
}
