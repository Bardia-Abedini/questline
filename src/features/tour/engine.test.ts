import { describe, expect, it } from 'vitest';
import en from '@/i18n/locales/en/tour.json';
import fa from '@/i18n/locales/fa/tour.json';
import {
  clipForDock,
  clipToViewport,
  DOCK_BELOW,
  GAP,
  keyAction,
  keyBelongsToPage,
  MARGIN,
  moveIndex,
  placeCard,
  scrollDelta,
  unionBox,
} from './engine';
import { STEPS } from './steps';

const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };
const card = { width: 360, height: 200 };

describe('placeCard', () => {
  it('centres the card when there is no target', () => {
    expect(placeCard({ target: null, card, viewport: desktop })).toEqual({
      kind: 'center',
      top: 300,
      left: 460,
    });
  });

  it('puts the card below a target, lined up with its start edge', () => {
    const target = { top: 100, left: 400, width: 500, height: 60 };
    expect(placeCard({ target, card, viewport: desktop })).toEqual({
      kind: 'anchor',
      side: 'below',
      top: 160 + GAP,
      left: 400,
    });
    // Right to left: lined up with the right edge.
    expect(placeCard({ target, card, viewport: desktop, rtl: true })).toMatchObject({
      side: 'below',
      left: 900 - 360,
    });
  });

  it('goes above when there is no room below, and beside a tall target', () => {
    const low = { top: 650, left: 400, width: 300, height: 100 };
    expect(placeCard({ target: low, card, viewport: desktop })).toMatchObject({
      side: 'above',
      top: 650 - GAP - 200,
    });
    const tall = { top: 20, left: 300, width: 500, height: 760 };
    expect(placeCard({ target: tall, card, viewport: desktop })).toMatchObject({
      kind: 'anchor',
      side: 'end',
      left: 800 + GAP,
    });
    // Right to left, "end" is the left side; only 300px there, so it goes to the right.
    expect(placeCard({ target: tall, card, viewport: desktop, rtl: true })).toMatchObject({
      side: 'start',
      left: 800 + GAP,
    });
  });

  it('docks when nothing fits, and keeps the card inside the screen', () => {
    const wide = { top: 0, left: 0, width: 1280, height: 800 };
    expect(placeCard({ target: wide, card, viewport: desktop })).toEqual({
      kind: 'dock',
      edge: 'bottom',
    });
    const edge = { top: 100, left: 1200, width: 60, height: 40 };
    const placed = placeCard({ target: edge, card, viewport: desktop });
    expect(placed.kind === 'anchor' && placed.left).toBe(1280 - 360 - MARGIN);
  });

  it('docks on phones: bottom, or top when the target is low', () => {
    expect(DOCK_BELOW).toBeGreaterThan(phone.width);
    const high = { top: 120, left: 16, width: 358, height: 80 };
    expect(placeCard({ target: high, card, viewport: phone })).toEqual({
      kind: 'dock',
      edge: 'bottom',
    });
    const low = { top: 700, left: 16, width: 358, height: 60 };
    expect(placeCard({ target: low, card, viewport: phone })).toEqual({
      kind: 'dock',
      edge: 'top',
    });
    expect(placeCard({ target: null, card, viewport: phone })).toEqual({
      kind: 'dock',
      edge: 'bottom',
    });
  });
});

describe('boxes', () => {
  it('unions several elements and ignores empty ones', () => {
    expect(
      unionBox([
        { top: 10, left: 20, width: 100, height: 30 },
        { top: 60, left: 5, width: 50, height: 20 },
        { top: 0, left: 0, width: 0, height: 0 },
      ]),
    ).toEqual({ top: 10, left: 5, width: 115, height: 70 });
    expect(unionBox([])).toBeNull();
  });

  it('clips a tall target to the screen', () => {
    expect(clipToViewport({ top: -50, left: 10, width: 100, height: 2000 }, desktop)).toEqual({
      top: 0,
      left: 10,
      width: 100,
      height: 800,
    });
    expect(clipToViewport({ top: 900, left: 0, width: 10, height: 10 }, desktop)).toBeNull();
  });
});

describe('scrollDelta', () => {
  it('scrolls only when needed, below the header and above a docked card', () => {
    expect(scrollDelta({ top: 200, left: 0, width: 10, height: 100 }, 800, 60)).toBe(0);
    // Hidden under the header: centred in the space below it.
    expect(scrollDelta({ top: 20, left: 0, width: 10, height: 100 }, 800, 60)).toBe(
      20 + 50 - (72 + 788) / 2,
    );
    // Taller than the space: its top goes just below the header.
    expect(scrollDelta({ top: 300, left: 0, width: 10, height: 2000 }, 800, 60)).toBe(300 - 72);
    // A card docked at the bottom takes 300px.
    expect(scrollDelta({ top: 600, left: 0, width: 10, height: 50 }, 844, 60, 300)).toBe(
      625 - (72 + 532) / 2,
    );
  });
});

describe('clipForDock', () => {
  it('rings only the part above a card docked at the bottom', () => {
    const tall = { top: 80, left: 0, width: 700, height: 650 };
    expect(clipForDock(tall, 'bottom', 230, 800)).toEqual({ ...tall, height: 800 - 230 - 24 - 80 });
    expect(clipForDock(tall, 'top', 230, 800)).toEqual({ ...tall, top: 254, height: 730 - 254 });
    // Too little left: the whole target keeps its ring.
    const low = { top: 700, left: 0, width: 100, height: 60 };
    expect(clipForDock(low, 'bottom', 230, 800)).toBe(low);
  });
});

describe('keyboard', () => {
  it('follows the reading direction', () => {
    expect(keyAction('ArrowRight', false)).toBe('next');
    expect(keyAction('ArrowLeft', false)).toBe('back');
    expect(keyAction('ArrowLeft', true)).toBe('next');
    expect(keyAction('ArrowRight', true)).toBe('back');
    expect(keyAction('Escape', true)).toBe('end');
    expect(keyAction('Enter', false)).toBeNull();
  });

  it('leaves arrows to text fields and arrow-key widgets', () => {
    document.body.innerHTML = `
      <input id="text" />
      <input id="box" type="checkbox" />
      <div role="radiogroup"><button id="radio"></button></div>
      <button id="plain"></button>
      <div data-tour-card><button id="next"></button></div>`;
    const el = (id: string) => document.getElementById(id);
    expect(keyBelongsToPage(el('text'))).toBe(true);
    expect(keyBelongsToPage(el('radio'))).toBe(true);
    expect(keyBelongsToPage(el('box'))).toBe(false);
    expect(keyBelongsToPage(el('plain'))).toBe(false);
    expect(keyBelongsToPage(el('next'))).toBe(false);
    expect(keyBelongsToPage(document.body)).toBe(false);
  });

  it('moves within the tour', () => {
    expect(moveIndex(0, 'back', 30)).toBe(0);
    expect(moveIndex(0, 'next', 30)).toBe(1);
    expect(moveIndex(29, 'next', 30)).toBe(29);
  });
});

describe('steps', () => {
  it('has 20 to 30 steps, unique ids, starting with the intro and ending at the end', () => {
    expect(STEPS.length).toBeGreaterThanOrEqual(20);
    expect(STEPS.length).toBeLessThanOrEqual(30);
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length);
    expect(STEPS[0]!.id).toBe('intro');
    expect(STEPS.at(-1)!.id).toBe('end');
  });

  it('has a title, body and chapter name in both languages for every step', () => {
    for (const lang of [en, fa]) {
      const steps = lang.steps as Record<string, { title: string; body: string }>;
      for (const s of STEPS) {
        expect(steps[s.id]?.title, `${s.id} title`).toBeTruthy();
        expect(steps[s.id]?.body, `${s.id} body`).toBeTruthy();
        expect((lang.chapters as Record<string, string>)[s.chapter]).toBeTruthy();
      }
    }
  });

  it('finds nothing on an empty page instead of failing', () => {
    document.body.innerHTML = '<main></main>';
    for (const s of STEPS) {
      const found = [s.target?.({ demo: false, refs: {} })].flat().filter(Boolean);
      expect(found, s.id).toEqual([]);
    }
  });
});
