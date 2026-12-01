// Generates app/public/catalog.op18.json from the official card list (ADR 004).
// The result and the downloaded pages stay on this machine: both are ignored by git.
// Usage: npm run catalog:generate [-- --refresh]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import {
  buildCards,
  differences,
  numbersWithoutBase,
  parseCardList,
  seriesIdFor,
} from './parse.ts';

const SET_ID = 'OP18';
const SOURCES = {
  en: { host: 'en.onepiece-cardgame.com', series: '569118' },
  fr: { host: 'fr.onepiece-cardgame.com', series: '622118' },
};
const CACHE = new URL('cache/', import.meta.url);
const OUTPUT = new URL('../../app/public/catalog.op18.json', import.meta.url);
const refresh = process.argv.includes('--refresh');

async function page(host: string, series: string): Promise<string> {
  const file = new URL(`${host.slice(0, 2)}-${series}.html`, CACHE);
  if (!refresh && existsSync(file)) return readFileSync(file, 'utf8');
  // A short pause and a neutral client name: no personal information is sent.
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const url = `https://${host}/cardlist/?series=${series}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'catalog-tool' } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const text = await response.text();
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file, text);
  return text;
}

const enPage = await page(SOURCES.en.host, SOURCES.en.series);
const enEntries = parseCardList(enPage);
const frEntries = parseCardList(await page(SOURCES.fr.host, SOURCES.fr.series));

const prefixes = new Set(
  numbersWithoutBase([...enEntries, ...frEntries]).map((number) => number.split('-')[0]!),
);
const originEntries = [];
for (const prefix of prefixes) {
  const originPage = await page(SOURCES.en.host, seriesIdFor(enPage, prefix));
  originEntries.push(...parseCardList(originPage));
}

const cards = buildCards(SET_ID, enEntries, originEntries);
const gaps = differences(cards, buildCards(SET_ID, frEntries, originEntries));
if (gaps.length > 0) {
  throw new Error(`English and French lists disagree:\n${gaps.join('\n')}`);
}

writeFileSync(OUTPUT, JSON.stringify({ setId: SET_ID, cards }));
const byRarity = Object.groupBy(cards, (card) => card.rarity);
console.log(`${cards.length} cards written to app/public/catalog.op18.json`);
console.log(
  Object.entries(byRarity)
    .map(([rarity, group]) => `${rarity}: ${group!.length}`)
    .join(', '),
);
