import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { usePreferences } from '@/app/preferences/preferences';
import { isDemoMode } from '@/data';
import { useFormat } from '@/i18n/useFormat';
import { Button, cx, IconButton, ProgressBar } from '@/ui';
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
  type Box,
  type Size,
} from './engine';
import { loadTourContext, STEPS, type TourContext } from './steps';
import { endTour, showStep, useTour } from './store';

/** How long to wait for a step's target before showing the card in the middle. */
const WAIT_MS = 2500;
/** How often a found target is looked up again (pages re-render and replace elements). */
const RECHECK_MS = 400;
/** Space between the highlight ring and the element. */
const RING = 6;

const isRtl = () => document.documentElement.dir === 'rtl';
const viewportSize = (): Size => ({ width: window.innerWidth, height: window.innerHeight });

function sameBox(a: Box | null, b: Box | null) {
  if (!a || !b) return a === b;
  return (
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

/**
 * The guided tour: a ring around the real element with the rest of the page dimmed (clicks
 * still reach the page), and a small card with the step, Back / Next / End tour.
 * Arrow keys follow the reading direction; Escape ends the tour.
 */
export default function TourOverlay() {
  const { t } = useTranslation('tour');
  const { number } = useFormat();
  const navigate = useNavigate();
  const index = useTour((s) => s.index);
  const reduceMotion = usePreferences((s) => s.resolved.reduceMotion);
  const [ctx, setCtx] = useState<TourContext | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [missing, setMissing] = useState(false);
  const [viewport, setViewport] = useState<Size>(viewportSize);
  const [card, setCard] = useState<Size>({ width: 360, height: 220 });
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const step = STEPS[index]!;
  const total = STEPS.length;
  const last = index === total - 1;

  useEffect(() => {
    let alive = true;
    void loadTourContext(isDemoMode()).then((c) => alive && setCtx(c));
    return () => {
      alive = false;
    };
  }, []);

  // Arriving at a step: open its page, then let it prepare (demo data, opening a panel).
  useEffect(() => {
    if (!ctx) return;
    let cancelled = false;
    void (async () => {
      const route = typeof step.route === 'function' ? await step.route(ctx) : step.route;
      if (cancelled) return;
      const here = location.pathname + location.search;
      if (route && here !== route && !step.stay?.(location.pathname)) navigate(route);
      await step.enter?.(ctx);
    })().catch((e: unknown) => console.warn('[tour] step', e));
    return () => {
      cancelled = true;
      void Promise.resolve(step.leave?.(ctx)).catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, ctx]);

  // Following the target: found again when the page replaces it, measured every frame.
  useEffect(() => {
    if (!ctx) return;
    const started = performance.now();
    let els: Element[] = [];
    let lastLookup = -Infinity;
    let focused = false;
    let lastScroll = -Infinity;
    let scrolls = 0;
    let frame = 0;
    const tick = (now: number) => {
      if (!step.target) {
        setBox(null);
        setMissing(false);
        return;
      }
      if (els.some((e) => !e.isConnected) || now - lastLookup > RECHECK_MS) {
        lastLookup = now;
        els = [step.target!(ctx)].flat().filter((e): e is Element => !!e);
      }
      if (els.length > 0) {
        const vp = viewportSize();
        if (!focused) {
          focused = true;
          // A page that just loaded may have focused a field (the quest form does); the
          // presenter has not typed yet, so arrows and Enter go back to the tour.
          if (!cardRef.current?.contains(document.activeElement))
            nextRef.current?.focus({ preventScroll: true });
        }
        // Brought into view below the sticky header (and above a docked card). Pages still
        // loading can shift it, so it is corrected a few times, never fought over.
        const whole = unionBox(els.map((e) => e.getBoundingClientRect()));
        if (whole && scrolls < 3 && now - lastScroll > 700) {
          const header = document.querySelector('header.sticky')?.getBoundingClientRect();
          const top = Math.max(0, header?.bottom ?? 0);
          const cardHeight = cardRef.current?.offsetHeight ?? 0;
          // Leave room for the card: docked below on phones, under the target elsewhere.
          const reserve =
            vp.width < DOCK_BELOW
              ? cardHeight + MARGIN
              : whole.height + GAP + cardHeight <= vp.height - top - MARGIN * 2
                ? cardHeight + GAP
                : 0;
          const delta = scrollDelta(whole, vp.height, top, reserve);
          if (Math.abs(delta) > 2) {
            scrolls++;
            lastScroll = now;
            window.scrollBy({ top: delta, behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        }
        const visible = unionBox(els.map((e) => e.getBoundingClientRect()));
        const next = visible && clipToViewport(visible, vp);
        setBox((prev) => (sameBox(prev, next) ? prev : next));
        setMissing(false);
      } else {
        setBox(null);
        setMissing(now - started > WAIT_MS);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, ctx]);

  useEffect(() => {
    const onResize = () => setViewport(viewportSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setCard((prev) =>
        prev.width === r.width && prev.height === r.height
          ? prev
          : { width: r.width, height: r.height },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const go = (action: 'next' | 'back') => {
    if (action === 'next' && last) endTour();
    else showStep(moveIndex(index, action, total));
  };

  // Keyboard: arrows move (unless a text field or widget needs them), Escape ends.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const action = keyAction(e.key, isRtl());
      if (!action) return;
      if (action === 'end') {
        // An open dialog (e.g. the overdue prompt) closes first.
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        e.preventDefault();
        endTour();
        return;
      }
      if (keyBelongsToPage(e.target)) return;
      e.preventDefault();
      go(action);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  // Focus moves to Next on every step; on leaving, back to where the tour was started from.
  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, [index]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => {
      if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
      else document.getElementById('main')?.focus({ preventScroll: true });
    };
  }, []);

  const placement = placeCard({ target: box, card, viewport, rtl: isRtl() });
  const ring =
    box && placement.kind === 'dock'
      ? clipForDock(box, placement.edge, card.height, viewport.height)
      : box;
  const docked = placement.kind === 'dock';
  const cardStyle: CSSProperties =
    placement.kind === 'dock' ? {} : { top: placement.top, left: placement.left };
  const motion = !reduceMotion && 'transition-[top,left,width,height] duration-200 ease-out';
  const counter = t('card.counter', { current: number(index + 1), total: number(total) });
  const title = t(`steps.${step.id}.title` as never) as string;
  const body = t(
    `steps.${step.id}.${step.id === 'end' && ctx?.demo ? 'body_demo' : 'body'}` as never,
  ) as string;

  // Outside #root, so it stays usable while a dialog makes the app inert (the overdue prompt).
  return createPortal(
    <>
      {ring ? (
        <div
          aria-hidden
          data-testid="tour-spotlight"
          className={cx('pointer-events-none fixed z-[52] rounded-[1rem]', motion)}
          style={{
            top: ring.top - RING,
            left: ring.left - RING,
            width: ring.width + RING * 2,
            height: ring.height + RING * 2,
            boxShadow: '0 0 0 3px var(--ql-primary), 0 0 0 200vmax var(--ql-scrim)',
          }}
        />
      ) : (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[52] bg-scrim" />
      )}
      <div
        ref={cardRef}
        data-tour-card
        data-testid="tour-card"
        data-step={step.id}
        data-placement={placement.kind}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className={cx(
          'fixed z-[65] flex flex-col gap-2 rounded-lg sm:gap-3 border-2 border-border bg-surface p-4 text-text shadow-[0_5px_0_var(--ql-lip)]',
          docked
            ? cx(
                'inset-x-3 mx-auto max-w-lg',
                placement.edge === 'top'
                  ? 'top-[calc(env(safe-area-inset-top)+0.75rem)]'
                  : 'bottom-[calc(env(safe-area-inset-bottom)+0.75rem)]',
              )
            : cx('w-[min(23rem,calc(100vw-1.5rem))]', motion),
        )}
        style={cardStyle}
      >
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-sm font-extrabold text-muted">
            {t(`chapters.${step.chapter}`)} · {counter}
          </p>
          <IconButton icon="close" size="sm" label={t('card.end')} onClick={endTour} />
        </div>
        {/* Phones keep the card short; the counter above says the same. */}
        <div className="hidden sm:block">
          <ProgressBar
            value={index + 1}
            max={total}
            size="xs"
            label={t('card.label')}
            valueText={counter}
          />
        </div>
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="text-lg font-black leading-snug">
            {title}
          </h2>
          <p id={bodyId} className="text-text">
            {body}
          </p>
          {missing && !ctx?.demo && <p className="text-sm text-muted">{t('card.missing')}</p>}
        </div>
        {index === 0 && <p className="hidden text-xs text-faint md:block">{t('card.keys')}</p>}
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon="chevron-back"
            disabled={index === 0}
            onClick={() => go('back')}
          >
            {t('card.back')}
          </Button>
          <Button
            ref={nextRef}
            size="sm"
            iconEnd={last ? undefined : 'chevron-forward'}
            onClick={() => go('next')}
          >
            {last ? t('card.finish') : t('card.next')}
          </Button>
        </div>
        <p role="status" className="ql-visually-hidden">
          {counter}: {title}
        </p>
      </div>
    </>,
    document.body,
  );
}
