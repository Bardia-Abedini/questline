import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { startTour, useTourActive } from '@/features/tour/slots';
import { Button, Icon, IconButton, Modal } from '@/ui';
import { dismissTourOffer, exitDemo, resetDemo, tourOffered } from './lifecycle';
import './demo.css';

/**
 * The calm, always-there demo bar: a strip above the tab bar on phones, a small card at the
 * foot of the side bar on wider screens (and in focus mode). It offers the tour once on
 * entry, and steps aside while the tour runs (the tour card has its own End button).
 */
export function DemoBar() {
  const { t } = useTranslation('demo');
  const touring = useTourActive();
  const [offer, setOffer] = useState(tourOffered);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.demo = '1';
    return () => {
      delete document.documentElement.dataset.demo;
    };
  }, []);

  const start = () => {
    dismissTourOffer();
    setOffer(false);
    startTour();
  };
  const later = () => {
    dismissTourOffer();
    setOffer(false);
  };

  return (
    <>
      {!touring && (
        <section
          aria-label={t('banner.region')}
          data-testid="demo-bar"
          className="ql-demo-bar fixed inset-x-0 bottom-[calc(var(--ql-tabbar-h)+env(safe-area-inset-bottom))] z-40 border-t-2 border-border bg-surface-2 md:inset-x-auto md:start-4 md:bottom-4 md:w-[calc(var(--ql-sidebar-w)-2rem)] md:rounded-lg md:border-2 md:bg-surface md:shadow-[0_4px_0_var(--ql-lip)]"
        >
          {offer && (
            <div
              className="flex flex-col gap-2 border-b-2 border-border px-4 py-3 md:px-3"
              data-testid="demo-tour-offer"
            >
              <p className="font-extrabold">{t('offer.title')}</p>
              <p className="text-sm text-muted">{t('offer.body')}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" icon="lantern" onClick={start}>
                  {t('offer.start')}
                </Button>
                <Button size="sm" variant="ghost" onClick={later}>
                  {t('offer.later')}
                </Button>
              </div>
            </div>
          )}
          <div className="mx-auto flex max-w-3xl items-center gap-1 px-3 pb-2.5 pt-1.5 md:flex-col md:items-stretch md:gap-1 md:p-3">
            <p className="flex min-w-0 flex-1 items-center gap-2 text-sm font-extrabold md:flex-none">
              <Icon name="eye" className="shrink-0 text-primary" />
              <span className="truncate">{t('banner.label')}</span>
            </p>
            <p className="hidden text-xs text-muted md:block">{t('banner.hint')}</p>
            {!offer && (
              <Button
                size="sm"
                variant="soft"
                icon="lantern"
                onClick={start}
                className="md:mt-2 md:justify-start"
              >
                {t('banner.tour')}
              </Button>
            )}
            <div className="flex items-center md:hidden">
              <IconButton
                icon="refresh"
                size="sm"
                label={t('banner.reset')}
                onClick={() => setConfirmReset(true)}
              />
              <IconButton icon="close" size="sm" label={t('banner.exit')} onClick={exitDemo} />
            </div>
            <div className="hidden flex-col md:flex">
              <Button
                size="sm"
                variant="ghost"
                icon="refresh"
                onClick={() => setConfirmReset(true)}
                className="justify-start"
              >
                {t('banner.reset')}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon="close"
                onClick={exitDemo}
                className="justify-start"
              >
                {t('banner.exit')}
              </Button>
            </div>
          </div>
        </section>
      )}
      <Modal
        open={confirmReset}
        size="sm"
        onClose={() => setConfirmReset(false)}
        title={t('reset.title')}
        description={t('reset.body')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              {t('reset.cancel')}
            </Button>
            <Button icon="refresh" onClick={resetDemo}>
              {t('reset.confirm')}
            </Button>
          </>
        }
      />
    </>
  );
}
