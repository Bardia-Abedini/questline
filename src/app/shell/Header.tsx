import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePlayerStats } from '@/data/hooks';
import { SyncStatusSlot } from '@/features/cloud/slots';
import { AvatarBadge } from '@/features/game/slots';
import { QuickCaptureSlot } from '@/features/quests/slots';
import { useFormat } from '@/i18n/useFormat';
import { cx, Icon, ProgressBar } from '@/ui';
import { PATHS } from '../routing';

/**
 * Slim header (plan section 2): avatar, level, XP bar, gold, streak. All values are
 * derived live from the reward ledger. Foundation-owned; packages plug in through slots.
 */
export function Header() {
  const { t } = useTranslation('common');
  const { number } = useFormat();
  const stats = usePlayerStats();
  const level = stats?.level.level ?? 1;
  const into = stats?.level.xpIntoLevel ?? 0;
  const need = stats?.level.xpForNext ?? 100;
  const gold = stats?.gold ?? 0;
  const streak = stats?.streak;
  const resting = streak?.status === 'resting';

  return (
    <header
      className="sticky top-0 z-30 border-b-2 border-border bg-bg"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div
        className="mx-auto flex min-h-[var(--ql-header-h)] w-full max-w-3xl flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-1.5 sm:px-6"
        aria-label={t('header.status_label')}
        role="group"
      >
        <Link
          to={PATHS.home}
          className="shrink-0 rounded-full ring-2 ring-primary/25 transition-transform hover:scale-105"
        >
          <AvatarBadge size={38} />
        </Link>

        <div className="flex min-w-fit flex-1 flex-col gap-1">
          <div className="flex items-baseline gap-2 text-sm leading-none">
            <span className="whitespace-nowrap font-extrabold text-text" data-testid="header-level">
              {t('header.level', { level: number(level) })}
            </span>
            {/* The exact XP is also the bar's value text; on narrow headers it is left out
                rather than cut off (larger text, dyslexia font, Persian). */}
            <span aria-hidden className="hidden whitespace-nowrap text-xs text-muted sm:inline">
              {t('header.xp_value', { current: number(into), total: number(need) })}
            </span>
          </div>
          <ProgressBar
            value={into}
            max={need}
            size="sm"
            label={t('header.xp')}
            valueText={t('header.xp_value', { current: number(into), total: number(need) })}
          />
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-[0.75rem] border-2 border-gold/60 bg-gold-soft px-2 py-0.5 text-sm font-extrabold text-gold-text"
            title={t('header.gold')}
            data-testid="header-gold"
          >
            <Icon name="coin" className="text-gold" />
            <span className="ql-visually-hidden">{t('header.gold')}:</span>
            {number(gold)}
          </span>
          <span
            className={cx(
              'inline-flex items-center gap-1 rounded-[0.75rem] border-2 px-2 py-0.5 text-sm font-extrabold',
              resting
                ? 'border-border bg-surface-2 text-muted'
                : 'border-primary/40 bg-primary-soft text-streak',
            )}
            title={resting ? t('header.streak_resting') : t('header.streak')}
            data-testid="header-streak"
          >
            <Icon name="flame" filled={!resting && (streak?.current ?? 0) > 0} />
            <span className="ql-visually-hidden">
              {t('header.streak_value', { count: streak?.current ?? 0 })}
              {resting ? ` (${t('header.streak_resting')})` : ''}
            </span>
            <span aria-hidden>{number(streak?.current ?? 0)}</span>
          </span>
          <SyncStatusSlot />
          <QuickCaptureSlot />
        </div>
      </div>
    </header>
  );
}
