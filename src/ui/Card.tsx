import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from './cx';

export type CardTone = 'default' | 'sunken' | 'highlight' | 'xp' | 'gold';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li';
  tone?: CardTone;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Adds hover/press feedback for clickable cards (put the click target inside). */
  interactive?: boolean;
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
}

const TONES: Record<CardTone, string> = {
  default: 'bg-surface border-2 border-border',
  sunken: 'bg-surface-2 border-2 border-transparent',
  highlight: 'bg-primary-soft border-2 border-primary/40',
  xp: 'bg-xp-soft border-2 border-xp/25',
  gold: 'bg-gold-soft border-2 border-gold/35',
};

const PADDING = { none: '', sm: 'p-3', md: 'p-4 sm:p-5', lg: 'p-6 sm:p-8' };

export function Card({
  as: Tag = 'div',
  tone = 'default',
  padding = 'md',
  interactive = false,
  className,
  ref,
  ...rest
}: CardProps) {
  return (
    <Tag
      ref={ref as never}
      className={cx(
        'rounded-lg',
        TONES[tone],
        PADDING[padding],
        interactive &&
          'shadow-[0_4px_0_var(--ql-lip)] transition-[transform,box-shadow,border-color] duration-100 ease-out hover:border-border-strong/50 active:translate-y-1 active:shadow-none',
        className,
      )}
      {...rest}
    />
  );
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cx('text-lg font-black text-text', className)} {...rest} />;
}
