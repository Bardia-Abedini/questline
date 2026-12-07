import { cx } from './cx';

/** Shared look of text inputs, textareas and selects. */
export const controlClass = cx(
  'w-full min-h-11 rounded-md border-2 border-border-strong bg-surface px-3.5 py-2 text-base font-semibold text-text',
  'placeholder:font-normal placeholder:text-faint',
  'transition-[border-color,box-shadow] duration-150',
  'hover:border-primary/70 focus-visible:outline-none focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-focus/30',
  'aria-[invalid=true]:border-danger disabled:opacity-60 disabled:cursor-not-allowed',
);
