// Generates app/public/catalog.all.json from the official card lists (ADR 004, ADR 019).
// The result and the downloaded pages stay on this machine: both are ignored by git.
// Usage: npm run catalog:generate [-- --refresh] [--check-fr]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import {
  buildCatalog,
  compareWithList,
  listSeries,
  parseCardList,
  productCode,
  type ProductList,
} from './parse.ts';

const HOST = 'en.onepiece-cardgame.com';
/** Any series page carries the full list of series. */
const FIRST_SERIES = '569118';
/** Only used for the optional comparison with the French list of the OP-18 product. */
const FRENCH = { host: 'fr.onepiece-cardgame.com', series: '622118', product: 'OP18' };
const CACHE = new URL('cache/', import.meta.url);
const OUTPUT = new URL('../../app/public/catalog.all.json', import.meta.url);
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

const series = listSeries(await page(HOST, FIRST_SERIES)).filter((s) => s.id);
console.log(`${series.length} lists to read`);
const lists: ProductList[] = [];
for (const { id, label } of series) {
  lists.push({ product: productCode(label), entries: parseCardList(await page(HOST, id)) });
}

const { cards, problems } = buildCatalog(lists);
if (process.argv.includes('--check-fr')) {
  const entries = parseCardList(await page(FRENCH.host, FRENCH.series));
  problems.push(...compareWithList(cards, entries).map((gap) => `French list: ${gap}`));
}
if (problems.length > 0) {
  console.error(`${problems.length} problem(s), nothing written:\n${problems.join('\n')}`);
  process.exit(1);
}

writeFileSync(OUTPUT, JSON.stringify({ cards }));
const bySet = Object.groupBy(cards, (card) => card.setId);
console.log(
  `${cards.length} cards in ${Object.keys(bySet).length} sets written to app/public/catalog.all.json`,
);
console.log(
  Object.entries(Object.groupBy(cards, (card) => card.rarity))
    .map(([rarity, group]) => `${rarity}: ${group!.length}`)
    .join(', '),
);
