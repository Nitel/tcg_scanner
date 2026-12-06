// Fictive pages only: no content from the official site is versioned (ADR 004).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildCatalog,
  compareWithList,
  listSeries,
  parseCardList,
  productCode,
  setOf,
} from './parse.ts';

const block = (id: string, rarity: string, color: string): string => `
  <dl class="modalCol" id="${id}">
    <dt><div class="infoCol">
      <span>${id.split('_')[0]}</span> | <span>${rarity}</span> | <span>CHARACTER</span>
    </div></dt>
    <dd><div class="color"><h3>Color</h3>${color}</div></dd>
  </dl>`;
const list = (product: string, ...blocks: string[]) => ({
  product,
  entries: parseCardList(blocks.join('')),
});

describe('card list parsing', () => {
  it('reads rarity and colors, in English and in French', () => {
    assert.deepEqual(parseCardList(block('OP99-001', 'L', 'Red/Green')), [
      { id: 'OP99-001', rarity: 'L', colors: ['red', 'green'] },
    ]);
    assert.deepEqual(parseCardList(block('OP99-001', 'L', 'Rouge'))[0]?.colors, ['red']);
  });

  it('fails rather than guessing', () => {
    assert.throws(() => parseCardList('<html></html>'), /No card found/);
    assert.throws(() => parseCardList(block('OP99-001', 'C', 'Pink')), /unknown color/);
  });

  it('finds the series and their product code', () => {
    const page = `<select name="series">
      <option value="">ALL</option>
      <option value="11">BOOSTER -FICTIVE- [OP-99]</option>
      <option value="12">BOOSTER -FICTIVE- &lt;br&gt;[OP98-EB99]</option>
      <option value="13">PREMIUM BOOSTER [PRB-99]</option>
      <option value="14">Promotion card</option>
      <option value="15">Other Product Card</option>
    </select>`;
    const series = listSeries(page).filter((s) => s.id);

    assert.deepEqual(
      series.map((s) => productCode(s.label)),
      ['OP99', 'OP98-EB99', 'PRB99', 'PROMO', 'OTHER'],
    );
    assert.throws(() => listSeries('<html></html>'), /No series/);
    assert.throws(() => productCode('Mystery'), /No product code/);
  });

  it('tells the set of a card number', () => {
    assert.equal(setOf('OP99-001'), 'OP99');
    assert.equal(setOf('P-012'), 'P');
  });
});

describe('catalog assembly', () => {
  const OP99 = list('OP99', block('OP99-001', 'L', 'Red'), block('OP99-001_p1', 'L', 'Red'));
  const PRB = list(
    'PRB99',
    block('OP99-001_p2', 'SP CARD', 'Red'),
    block('OP99-002_p1', 'SP CARD', 'Blue'),
  );
  const OP98 = list('OP98', block('OP98-007', 'SR', 'Blue'), block('OP99-002', 'C', 'Blue'));

  it('merges the lists: one card per number, set of origin, every product', () => {
    const { cards, problems } = buildCatalog([OP99, PRB, OP98]);

    assert.deepEqual(problems, []);
    assert.deepEqual(cards, [
      { cardNumber: 'OP98-007', setId: 'OP98', colors: ['blue'], rarity: 'SR', products: ['OP98'] },
      {
        cardNumber: 'OP99-001',
        setId: 'OP99',
        colors: ['red'],
        rarity: 'L',
        products: ['OP99', 'PRB99'],
      },
      {
        cardNumber: 'OP99-002',
        setId: 'OP99',
        colors: ['blue'],
        rarity: 'C',
        products: ['OP98', 'PRB99'],
      },
    ]);
  });

  it('reports what it cannot settle, without guessing', () => {
    const { cards, problems } = buildCatalog([
      list('OP99', block('OP99-001', 'C', 'Red'), block('OP99-003_p1', 'SP CARD', 'Red')),
      list('OTHER', block('OP99-001', 'R', 'Red'), block('OP99-004', 'XX', 'Red')),
    ]);

    assert.deepEqual(cards, []);
    assert.equal(problems.length, 3);
    assert.match(problems.join('\n'), /OP99-001: lists disagree/);
    assert.match(problems.join('\n'), /OP99-003: no base entry/);
    assert.match(problems.join('\n'), /OP99-004: unexpected base rarity/);
  });

  it('compares the catalog with another list', () => {
    const { cards } = buildCatalog([OP99]);

    assert.deepEqual(compareWithList(cards, parseCardList(block('OP99-001', 'L', 'Rouge'))), []);
    assert.deepEqual(compareWithList(cards, parseCardList(block('OP99-001', 'C', 'Rouge'))), [
      'OP99-001: catalog L red / list C red',
    ]);
    assert.equal(compareWithList(cards, parseCardList(block('OP99-009', 'C', 'Rouge'))).length, 1);
  });
});
