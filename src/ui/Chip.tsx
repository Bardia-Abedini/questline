import type { HTMLAttributes, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from './cx';
import { Icon, type IconName } from './Icon';

export type ChipTone =
  'neutral' | 'primary' | 'accent' | 'xp' | 'gold' | 'success' | 'warning' | 'danger' | 'info';

const TONES: Record<ChipTone, string> = {
  neutral: 'bg-surface-2 text-text border-lip',
  primary: 'bg-primary-soft text-text border-primary/45',
  accent: 'bg-accent-soft text-text border-accent/45',
  xp: 'bg-xp-soft text-text border-xp/45',
  gold: 'bg-gold-soft text-gold-text border-gold/50',
  success: 'bg-success-soft text-success border-success/45',
  warning: 'bg-warning-soft text-warning border-warning/45',
  danger: 'bg-danger-soft text-danger border-danger/45',
  info: 'bg-info-soft text-info border-info/45',
};

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: ChipTone;
  icon?: IconName;
  /** A category color token suffix (sky, sage, rose...). Shows a colored dot. */
  dotColor?: string;
  /** Shows a remove button with this accessible label context. */
  onRemove?: () => void;
  size?: 'sm' | 'md';
  children: ReactNode;
}

/** Small label: difficulty, category, tag, status. */
export function Chip({
  tone = 'neutral',
  icon,
  dotColor,
  onRemove,
  size = 'md',
  className,
  children,
  ...rest
}: ChipProps) {
  const { t } = useTranslation('common');
  return (
    <span
      className={cx(
        'inline-flex max-w-full items-center gap-1 rounded-[0.625rem] border-2 font-extrabold',
        size === 'sm' ? 'px-1.5 py-px text-xs' : 'px-2 py-0.5 text-sm',
        TONES[tone],
        className,
      )}
      {...rest}
    >
      {dotColor && (
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-full"
          style={{ background: `var(--ql-cat-${dotColor})` }}
        />
      )}
      {icon && <Icon name={icon} size="1em" />}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t('remove_item', { item: typeof children === 'string' ? children : '' })}
          className="-me-1 ms-0.5 inline-flex size-5 items-center justify-center rounded-full hover:bg-black/10"
        >
          <Icon name="close" size="0.85em" />
        </button>
      )}
    </span>
  );
}

export interface ToggleChipProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onChange'> {
  selected: boolean;
  onChange: (selected: boolean) => void;
  icon?: IconName;
  dotColor?: string;
  disabled?: boolean;
  children: ReactNode;
}

/** A selectable chip (filters, tag pickers). Uses aria-pressed. */
export function ToggleChip({
  selected,
  onChange,
  icon,
  dotColor,
  disabled,
  className,
  children,
  ...rest
}: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onChange(!selected)}
      className={cx(
        'inline-flex min-h-9 pointer-coarse:min-h-11 items-center gap-1.5 rounded-[0.75rem] border-2 px-3.5 text-sm font-extrabold transition-[background-color,transform,box-shadow] duration-100 ease-out active:translate-y-[3px] active:shadow-none',
        selected
          ? 'border-primary bg-primary text-on-primary shadow-[0_3px_0_var(--ql-primary-lip)]'
          : 'border-border bg-surface text-text shadow-[0_3px_0_var(--ql-lip)] hover:bg-surface-2',
        'disabled:opacity-55',
        className,
      )}
      {...rest}
    >
      {selected ? <Icon name="check" size="1em" /> : icon && <Icon name={icon} size="1em" />}
      {dotColor && !selected && (
        <span
          aria-hidden
          className="size-2 rounded-full"
          style={{ background: `var(--ql-cat-${dotColor})` }}
        />
      )}
      {children}
    </button>
  );
}
