import { cx } from './cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary shadow-[0_5px_0_var(--ql-primary-lip)] hover:bg-primary-hover active:translate-y-[5px] active:shadow-none disabled:active:translate-y-0',
  secondary:
    'bg-surface text-text border-2 border-lip shadow-[0_4px_0_var(--ql-lip)] hover:bg-surface-2 active:translate-y-1 active:shadow-none disabled:active:translate-y-0',
  soft: 'bg-primary-soft text-text border-2 border-primary-soft-lip shadow-[0_4px_0_var(--ql-primary-soft-lip)] hover:brightness-[0.98] active:translate-y-1 active:shadow-none disabled:active:translate-y-0',
  ghost: 'bg-transparent text-text hover:bg-surface-2 active:bg-surface-3',
  danger:
    'bg-danger-soft text-danger border-2 border-danger-lip shadow-[0_4px_0_var(--ql-danger-lip)] hover:brightness-[0.98] active:translate-y-1 active:shadow-none disabled:active:translate-y-0',
};

export const buttonSizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 pointer-coarse:min-h-11 px-3.5 text-sm gap-1.5 rounded-[0.75rem]',
  md: 'min-h-11 px-5 text-base gap-2 rounded-md',
  lg: 'min-h-14 px-7 text-lg gap-2.5 rounded-[1.125rem] font-black',
};

/** Button look for things that are not <button>, e.g. a router <Link>. */
export function buttonClass(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra?: string,
): string {
  return cx(
    'inline-flex items-center justify-center font-extrabold transition-[background-color,transform,box-shadow,filter] duration-100 ease-out',
    buttonVariants[variant],
    buttonSizes[size],
    extra,
  );
}
