import { useTranslation } from 'react-i18next';

/** The app mark (public/favicon.svg). Decorative: the app name is always nearby. */
export function BrandMark({ size }: { size: number }) {
  return <img src="/favicon.svg" alt="" width={size} height={size} />;
}

/** Top of the desktop side bar: mark + wordmark. */
export function SidebarBrand() {
  const { t } = useTranslation('common');
  return (
    <div className="flex min-h-9 items-center gap-2.5 px-2">
      <BrandMark size={36} />
      <span className="font-display text-2xl font-bold text-text">{t('app_name')}</span>
    </div>
  );
}
