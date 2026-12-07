/**
 * Tour engine logic without React: where the card goes, what a key press does, and how the
 * highlighted area is measured. The overlay (TourOverlay.tsx) only wires these to the DOM.
 */

export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

/** Below this viewport width the card is docked to the top or bottom edge (phones). */
export const DOCK_BELOW = 640;
/** Space between the card and the viewport edge, and between the card and its target. */
export const MARGIN = 12;
export const GAP = 14;

export type Placement =
  | { kind: 'center'; top: number; left: number }
  | { kind: 'anchor'; top: number; left: number; side: 'below' | 'above' | 'start' | 'end' }
  | { kind: 'dock'; edge: 'top' | 'bottom' };

/** The smallest box around all of these (null when there are none). */
export function unionBox(boxes: readonly Box[]): Box | null {
  const real = boxes.filter((b) => b.width > 0 || b.height > 0);
  if (real.length === 0) return null;
  const top = Math.min(...real.map((b) => b.top));
  const left = Math.min(...real.map((b) => b.left));
  const bottom = Math.max(...real.map((b) => b.top + b.height));
  const right = Math.max(...real.map((b) => b.left + b.width));
  return { top, left, width: right - left, height: bottom - top };
}

/** The part of a box inside the viewport (a tall target is cut to what is on screen). */
export function clipToViewport(box: Box, viewport: Size): Box | null {
  const top = Math.max(0, box.top);
  const left = Math.max(0, box.left);
  const bottom = Math.min(viewport.height, box.top + box.height);
  const right = Math.min(viewport.width, box.left + box.width);
  if (bottom <= top || right <= left) return null;
  return { top, left, width: right - left, height: bottom - top };
}

/**
 * How far to scroll the page so a target is in view between `topInset` (the sticky header)
 * and `bottomInset` (a card docked at the bottom): nothing when it is already fully visible,
 * centred when it fits, else its top at the top.
 */
export function scrollDelta(
  box: Box,
  viewportHeight: number,
  topInset = 0,
  bottomInset = 0,
): number {
  const top = topInset + MARGIN;
  const bottom = viewportHeight - bottomInset - MARGIN;
  if (box.top >= top && box.top + box.height <= bottom) return 0;
  if (box.height > bottom - top) return box.top - top;
  return box.top + box.height / 2 - (top + bottom) / 2;
}

/**
 * With the card docked over part of a tall target, the ring shows only the uncovered part
 * (unless too little of it would be left).
 */
export function clipForDock(
  box: Box,
  edge: 'top' | 'bottom',
  cardHeight: number,
  viewportHeight: number,
): Box {
  const top = edge === 'top' ? Math.max(box.top, cardHeight + MARGIN * 2) : box.top;
  const bottom =
    edge === 'bottom'
      ? Math.min(box.top + box.height, viewportHeight - cardHeight - MARGIN * 2)
      : box.top + box.height;
  return bottom - top < 48 ? box : { ...box, top, height: bottom - top };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * Where the card goes. Phones dock it to the bottom edge, or the top when the target sits
 * low on the screen. Wider screens put it below the target, else above, else beside it,
 * else dock it; without a target it is centred. In right-to-left layouts the card lines up
 * with the target's right edge and "start" is the right side.
 */
export function placeCard(input: {
  target: Box | null;
  card: Size;
  viewport: Size;
  rtl?: boolean;
}): Placement {
  const { target, card, viewport, rtl = false } = input;
  const centred: Placement = {
    kind: 'center',
    top: Math.max(MARGIN, (viewport.height - card.height) / 2),
    left: Math.max(MARGIN, (viewport.width - card.width) / 2),
  };
  if (viewport.width < DOCK_BELOW) {
    if (!target) return { kind: 'dock', edge: 'bottom' };
    const lowOnScreen = target.top + target.height / 2 > viewport.height / 2;
    const coversBottom = target.top + target.height > viewport.height - card.height - MARGIN * 2;
    return { kind: 'dock', edge: lowOnScreen && coversBottom ? 'top' : 'bottom' };
  }
  if (!target) return centred;

  const maxLeft = viewport.width - card.width - MARGIN;
  const aligned = rtl ? target.left + target.width - card.width : target.left;
  const left = clamp(aligned, MARGIN, maxLeft);
  const below = target.top + target.height + GAP;
  if (below + card.height <= viewport.height - MARGIN)
    return { kind: 'anchor', side: 'below', top: below, left };
  const above = target.top - GAP - card.height;
  if (above >= MARGIN) return { kind: 'anchor', side: 'above', top: above, left };

  const top = clamp(target.top, MARGIN, viewport.height - card.height - MARGIN);
  const startRoom = rtl ? viewport.width - (target.left + target.width) : target.left;
  const endRoom = rtl ? target.left : viewport.width - (target.left + target.width);
  const needed = card.width + GAP + MARGIN;
  const toEnd = endRoom >= needed;
  const toStart = !toEnd && startRoom >= needed;
  if (toEnd || toStart) {
    const physicalRight = toEnd !== rtl;
    const side = toEnd ? 'end' : 'start';
    return {
      kind: 'anchor',
      side,
      top,
      left: physicalRight ? target.left + target.width + GAP : target.left - GAP - card.width,
    };
  }
  return { kind: 'dock', edge: 'bottom' };
}

export type KeyAction = 'next' | 'back' | 'end' | null;

/** Arrow keys follow the reading direction: in Persian the left arrow goes forward. */
export function keyAction(key: string, rtl: boolean): KeyAction {
  if (key === 'Escape') return 'end';
  if (key === 'ArrowRight') return rtl ? 'back' : 'next';
  if (key === 'ArrowLeft') return rtl ? 'next' : 'back';
  return null;
}

const WIDGET_ROLES =
  '[role="radiogroup"],[role="tablist"],[role="slider"],[role="listbox"],[role="menu"],[role="grid"],[role="spinbutton"]';

/** Arrow keys inside text fields and arrow-key widgets belong to them, not to the tour. */
export function keyBelongsToPage(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('[data-tour-card]')) return false;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (target as HTMLInputElement).type;
    return !['checkbox', 'radio', 'button', 'submit', 'reset'].includes(type);
  }
  return !!target.closest(WIDGET_ROLES);
}

/** The step index after a move, kept inside the tour. */
export function moveIndex(index: number, action: 'next' | 'back', total: number): number {
  return action === 'next' ? Math.min(total - 1, index + 1) : Math.max(0, index - 1);
}
