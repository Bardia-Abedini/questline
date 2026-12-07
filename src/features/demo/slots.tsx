/**
 * Public API of demo mode: the demo bar mounted at the app root, the Settings entries, and
 * the demo data the guided tour uses. OWNER: demo (presentation).
 */
import { useTranslation } from 'react-i18next';
import { isDemoMode } from '@/data';
import { startTour } from '@/features/tour/slots';
import { Button } from '@/ui';
import { DemoBar } from './DemoBar';
import { enterDemo, exitDemo } from './lifecycle';

export { demoRefs, revealOverduePrompt, settleOverduePrompt, type DemoRefs } from './refs';

/** Demo mode only: Start tour, Reset demo and Exit demo, on every route. */
export function DemoBarSlot() {
  return isDemoMode() ? <DemoBar /> : null;
}

/** Settings → About: take the tour, and try (or leave) the demo. */
export function DemoSettingsActions() {
  const { t } = useTranslation('demo');
  const demo = isDemoMode();
  return (
    <>
      <div className="flex flex-col gap-1">
        <div>
          <Button variant="secondary" icon="lantern" onClick={startTour}>
            {t('settings.tour')}
          </Button>
        </div>
        <p className="text-sm text-muted">{t('settings.tour_hint')}</p>
      </div>
      <div className="flex flex-col gap-1">
        <div>
          <Button
            variant="secondary"
            icon={demo ? 'close' : 'eye'}
            onClick={demo ? exitDemo : enterDemo}
          >
            {demo ? t('settings.exit') : t('settings.try')}
          </Button>
        </div>
        <p className="text-sm text-muted">
          {demo ? t('settings.exit_hint') : t('settings.try_hint')}
        </p>
      </div>
    </>
  );
}
