import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { cx, Icon } from '@/ui';
import { NAV_ITEMS } from '../navigation';

/** Bottom tab bar on phones. */
export function BottomTabBar() {
  const { t } = useTranslation('common');
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-border bg-surface md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid h-[var(--ql-tabbar-h)] max-w-xl grid-cols-6">
        {NAV_ITEMS.map((item) => (
          <li key={item.key} className="min-w-0">
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cx(
                  'group flex h-full flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] in-data-[font=dyslexic]:text-[10px] font-extrabold transition-colors',
                  isActive ? 'text-primary' : 'text-muted hover:text-text',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cx(
                      'grid h-8 w-12 place-items-center rounded-[0.75rem] border-2 transition-colors duration-200',
                      isActive
                        ? 'border-primary-lip bg-primary text-on-primary'
                        : 'border-transparent',
                    )}
                  >
                    <Icon name={item.icon} size={22} />
                  </span>
                  <span className="max-w-full whitespace-nowrap">{t(`nav.${item.key}`)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Side bar on tablets and desktops. */
export function SideBar() {
  const { t } = useTranslation('common');
  return (
    <aside className="sticky top-0 hidden h-dvh w-[var(--ql-sidebar-w)] shrink-0 flex-col gap-6 border-e-2 border-border bg-surface px-4 py-6 md:flex">
      <div className="flex items-center gap-2.5 px-2">
        <img src="/favicon.svg" alt="" width={36} height={36} className="rounded-md" />
        <span className="font-display text-2xl font-semibold text-text">{t('app_name')}</span>
      </div>
      <nav aria-label={t('nav.label')}>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.key}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cx(
                    'flex min-h-11 items-center gap-3 rounded-md border-2 px-3 font-extrabold transition-colors duration-150',
                    isActive
                      ? 'border-primary bg-primary-soft text-text'
                      : 'border-transparent text-muted hover:bg-surface-2 hover:text-text',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      name={item.icon}
                      size={22}
                      className={isActive ? 'text-primary' : undefined}
                    />
                    {t(`nav.${item.key}`)}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-auto px-2 text-sm text-faint">{t('tagline')}</p>
    </aside>
  );
}
