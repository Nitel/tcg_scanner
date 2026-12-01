// Fictive pages only: no content from the official site is versioned (ADR 004).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildCards,
  differences,
  numbersWithoutBase,
  parseCardList,
  seriesIdFor,
} from './parse.ts';

const block = (id: string, rarity: string, color: string): string => `
  <dl class="modalCol" id="${id}">
    <dt><div class="infoCol">
      <span>${id.split('_')[0]}</span> | <span>${rarity}</span> | <span>CHARACTER</span>
    </div></dt>
    <dd><div class="color"><h3>Color</h3>${color}</div></dd>
  </dl>`;

const SET = [
  block('OP99-001', 'L', 'Red/Green'),
  block('OP99-001_p1', 'L', 'Red/Green'),
  block('OP98-007_p2', 'SP CARD', 'Bleu'),
].join('');
const ORIGIN = block('OP98-007', 'SR', 'Blue') + block('OP98-008', 'C', 'Blue');

describe('catalog parsing', () => {
  it('builds one card per number, with the base rarity', () => {
    const cards = buildCards('OP99', parseCardList(SET), parseCardList(ORIGIN));

    assert.deepEqual(cards, [
      { cardNumber: 'OP98-007', setId: 'OP99', colors: ['blue'], rarity: 'SR' },
      { cardNumber: 'OP99-001', setId: 'OP99', colors: ['red', 'green'], rarity: 'L' },
    ]);
  });

  it('tells which numbers need their origin set', () => {
    assert.deepEqual(numbersWithoutBase(parseCardList(SET)), ['OP98-007']);
  });

  it('fails rather than guessing', () => {
    assert.throws(() => parseCardList('<html></html>'), /No card found/);
    assert.throws(() => parseCardList(block('OP99-001', 'C', 'Pink')), /unknown color/);
    assert.throws(() => buildCards('OP99', parseCardList(SET), []), /no base entry/);
    assert.throws(
      () => buildCards('OP99', parseCardList(block('OP99-001', 'XX', 'Red')), []),
      /unexpected base rarity/,
    );
  });

  it('reports differences between two languages', () => {
    const first = buildCards('OP99', parseCardList(block('OP99-001', 'C', 'Red')), []);
    const second = buildCards('OP99', parseCardList(block('OP99-001', 'C', 'Vert')), []);

    assert.deepEqual(differences(first, first), []);
    assert.deepEqual(differences(first, second), ['OP99-001: C red / C green']);
    assert.equal(differences(first, []).length, 1);
  });

  it('finds a series from its label', () => {
    const page = '<option value="42">BOOSTER -FICTIVE- [OP-99]</option>';

    assert.equal(seriesIdFor(page, 'OP99'), '42');
    assert.throws(() => seriesIdFor(page, 'ST99'), /No series/);
  });
});
