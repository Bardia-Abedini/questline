/**
 * The presenter's walkthrough: every feature in the order a demo flows, in chapters.
 * Each step can open a route, find the element(s) to highlight, and (in demo mode only)
 * prepare the example data, e.g. let the overdue prompt appear. Text lives in tour.json
 * under `steps.<id>`.
 *
 * Targets are found through the owning feature's own translated labels, test ids and ARIA,
 * so the tour needs no hooks in other packages. A target that is not there (no data yet,
 * or the markup changed) never breaks the tour: the card is shown in the middle instead.
 */
import i18next from 'i18next';
import { focusPath } from '@/app/routing';
import { db, listSteps } from '@/data';
import {
  demoRefs,
  revealOverduePrompt,
  settleOverduePrompt,
  type DemoRefs,
} from '@/features/demo/slots';

export interface TourContext {
  demo: boolean;
  refs: DemoRefs;
}

export type ChapterId =
  | 'intro'
  | 'today'
  | 'add'
  | 'quest'
  | 'focus'
  | 'due'
  | 'quests'
  | 'home'
  | 'shop'
  | 'stats'
  | 'settings'
  | 'end';

type Found = Element | null | undefined;

export interface TourStep {
  /** Text keys: `tour:steps.<id>.title` and `.body`. */
  id: string;
  chapter: ChapterId;
  /** Where the step happens; null or absent stays on the current page. */
  route?: string | ((ctx: TourContext) => Promise<string | null> | string | null);
  /** Already in the right place (e.g. focus mode moved on to /focus/<session>). */
  stay?: (path: string) => boolean;
  target?: (ctx: TourContext) => Found | Found[];
  enter?: (ctx: TourContext) => Promise<void> | void;
  leave?: (ctx: TourContext) => Promise<void> | void;
}

/* ------------------------------------------------------------ DOM helpers */

const tx = (key: string, options?: Record<string, unknown>) =>
  i18next.t(key as never, options as never) as unknown as string;

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

function shown(el: Element | null | undefined): el is HTMLElement {
  return el instanceof HTMLElement && el.getClientRects().length > 0;
}

function $(selector: string, root: ParentNode = document): HTMLElement | null {
  for (const el of root.querySelectorAll<HTMLElement>(selector)) if (shown(el)) return el;
  return null;
}

/** First visible element matching `selector` whose text is exactly `text`. */
function byText(selector: string, text: string, root: ParentNode = document): HTMLElement | null {
  for (const el of root.querySelectorAll<HTMLElement>(selector))
    if (norm(el.textContent) === norm(text) && shown(el)) return el;
  return null;
}

/** The section (or card) a heading with this text belongs to. */
function sectionOf(text: string): HTMLElement | null {
  const heading = byText('h1, h2, h3', text);
  return heading?.closest<HTMLElement>('section') ?? heading?.parentElement ?? null;
}

const tabpanel = () => $('main [role="tabpanel"]');

/* ------------------------------------------------------------- data helpers */

async function firstQuest(match: (q: { status: string; is_boss: boolean }) => boolean) {
  const rows = await db.quests.where('status').anyOf('active', 'backlog').toArray();
  return rows.find((q) => q.deleted_at === null && match(q)) ?? null;
}

/** Demo: the essay; otherwise the player's first active quest (read only). */
async function essayPath(ctx: TourContext): Promise<string | null> {
  const id = ctx.refs.essay ?? (await firstQuest((q) => q.status === 'active'))?.id;
  return id ? `/quests/${id}` : null;
}

const inFocus = (path: string) => path.startsWith('/focus/');

/* ------------------------------------------------------------------- steps */

export const STEPS: readonly TourStep[] = [
  { id: 'intro', chapter: 'intro', route: '/' },
  {
    id: 'active',
    chapter: 'today',
    route: '/',
    target: () => $('section[aria-labelledby="active-quests"]'),
  },
  {
    id: 'continue',
    chapter: 'today',
    route: '/',
    target: () => $('section[aria-labelledby="active-quests"] ol > li'),
  },
  {
    id: 'energy',
    chapter: 'today',
    route: '/',
    target: () => [
      byText('main button', tx('insights:what_now.button')),
      $('[data-testid="energy-check"]'),
    ],
  },
  { id: 'daily', chapter: 'today', route: '/', target: () => sectionOf(tx('game:daily.title')) },
  {
    id: 'capture',
    chapter: 'add',
    target: () => $(`header button[aria-label="${tx('quests:capture.open')}"]`),
  },
  {
    id: 'form_steps',
    chapter: 'add',
    route: '/quests/new',
    target: () => sectionOf(tx('quests:form.steps')),
  },
  {
    id: 'form_details',
    chapter: 'add',
    route: '/quests/new',
    target: () => {
      const toggle = $('main form button[aria-controls$="-details"]');
      const details = toggle && document.getElementById(toggle.getAttribute('aria-controls')!);
      if (!details || details.hidden) return null;
      // Priority, difficulty, time guess and due date (after the notes field).
      return Array.from(details.children).slice(1, 5);
    },
    // Opens "More details" (screen only, nothing is saved).
    enter: () =>
      waitFor(
        () => $('main form button[aria-controls$="-details"]'),
        (toggle) => {
          if (toggle.getAttribute('aria-expanded') === 'false') toggle.click();
        },
      ),
  },
  {
    id: 'form_ai',
    chapter: 'add',
    route: '/quests/new',
    target: () => byText('main form button', tx('quests:ai.break_down')),
  },
  {
    id: 'detail_steps',
    chapter: 'quest',
    route: essayPath,
    target: () => $(`main ol[aria-label="${tx('quests:detail.steps')}"]`),
  },
  {
    id: 'stuck',
    chapter: 'quest',
    route: essayPath,
    target: () => byText('main ol button', tx('quests:stuck.button')),
  },
  {
    id: 'boss',
    chapter: 'quest',
    route: async (ctx) => {
      const id = ctx.refs.biology ?? (await firstQuest((q) => q.is_boss))?.id;
      return id ? `/quests/${id}` : null;
    },
    target: () => document.getElementById('boss-title')?.parentElement,
  },
  {
    id: 'focus_timer',
    chapter: 'focus',
    // Demo only: opens focus mode on the essay's next step (a real session in the demo data).
    route: async (ctx) => {
      if (!ctx.demo || !ctx.refs.essay) return null;
      const next = (await listSteps(ctx.refs.essay)).find((s) => s.done_at === null);
      return next ? focusPath({ stepId: next.id }) : null;
    },
    stay: inFocus,
    // The whole focus column: the step, the timer and the buttons down to Stop.
    target: () => [
      $('main h1'),
      byText('main button', tx('focus:actions.done')),
      byText('main button', tx('focus:actions.pause')),
      byText('main button', tx('focus:actions.stop')),
    ],
  },
  {
    id: 'focus_done',
    chapter: 'focus',
    stay: inFocus,
    target: () =>
      $('[data-testid="focus-rewards"]') ?? byText('main button', tx('focus:actions.done')),
  },
  {
    id: 'overdue',
    chapter: 'due',
    route: '/',
    // Demo only: the seed holds the prompt back so it cannot interrupt the start.
    enter: (ctx) => (ctx.demo ? revealOverduePrompt() : undefined),
    leave: (ctx) => (ctx.demo ? settleOverduePrompt() : undefined),
    target: () =>
      byText('[role="dialog"] h2', tx('quests:overdue.title'))?.closest('[role="dialog"]'),
  },
  {
    id: 'backlog',
    chapter: 'quests',
    route: '/quests',
    target: () => [$('main input[type="search"]'), $('main button[aria-expanded][aria-controls]')],
  },
  {
    id: 'recurring',
    chapter: 'quests',
    route: '/quests',
    target: (ctx) =>
      ctx.refs.plants ? $(`main a[href="/quests/${ctx.refs.plants}"]`)?.closest('li') : null,
  },
  { id: 'inbox', chapter: 'quests', route: '/quests?tab=inbox', target: tabpanel },
  {
    id: 'done',
    chapter: 'quests',
    route: '/quests?tab=done',
    target: () => {
      const cards = Array.from(tabpanel()?.querySelectorAll('li') ?? []).slice(0, 2);
      return cards.length ? [$('main [role="tablist"]'), ...cards] : null;
    },
  },
  { id: 'templates', chapter: 'quests', route: '/quests/templates', target: () => $('main ul') },
  {
    id: 'home',
    chapter: 'home',
    route: '/home?tab=cottage',
    target: () => [
      $('[data-testid="home-name"]')?.closest('.rounded-lg'),
      tabpanel()?.querySelector('.rounded-lg'),
    ],
  },
  { id: 'achievements', chapter: 'home', route: '/home?tab=achievements', target: tabpanel },
  { id: 'rewards', chapter: 'shop', route: '/shop?tab=rewards', target: tabpanel },
  {
    id: 'cosmetics',
    chapter: 'shop',
    route: '/shop?tab=cosmetics',
    target: () => [$('main [role="tablist"]'), tabpanel()],
  },
  {
    id: 'stats',
    chapter: 'stats',
    route: '/stats',
    target: () => $('[data-testid="chart-focus"]'),
  },
  {
    id: 'recap',
    chapter: 'stats',
    route: '/stats',
    target: () => $('[data-testid="weekly-recap"]'),
  },
  {
    id: 'appearance',
    chapter: 'settings',
    route: '/settings',
    target: () => [
      sectionOf(tx('settings:appearance.title')),
      sectionOf(tx('settings:language.title')),
    ],
  },
  {
    id: 'focus_settings',
    chapter: 'settings',
    route: '/settings',
    target: () => sectionOf(tx('focus:settings.title')),
  },
  {
    id: 'account',
    chapter: 'settings',
    route: '/settings',
    target: () => $('[data-testid="settings-account"]')?.closest('section'),
  },
  { id: 'end', chapter: 'end' },
];

/** Runs `then` once `find` returns something (pages load lazily), for up to three seconds. */
async function waitFor<T>(find: () => T | null, then: (found: T) => void): Promise<void> {
  for (let i = 0; i < 30; i++) {
    const found = find();
    if (found) return then(found);
    await new Promise((r) => setTimeout(r, 100));
  }
}

export async function loadTourContext(demo: boolean): Promise<TourContext> {
  return { demo, refs: demo ? await demoRefs() : {} };
}
