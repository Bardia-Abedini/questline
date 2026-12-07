import type { HairSwatch, SkinSwatch } from './types';

/** Skin tones. Ids are stored in `profile.avatar.skin`. All free. */
export const SKIN_SWATCHES: Readonly<Record<string, SkinSwatch>> = {
  skin_1: { base: '#fde4d0', shade: '#f1c5a6', blush: '#f59a92' },
  skin_2: { base: '#f7cfa8', shade: '#e8af83', blush: '#ef9084' },
  skin_3: { base: '#e9b083', shade: '#d18f61', blush: '#e57d6a' },
  skin_4: { base: '#c98a5d', shade: '#a96c42', blush: '#d66b55' },
  skin_5: { base: '#99623e', shade: '#7b4a2c', blush: '#c25a4a' },
  skin_6: { base: '#6b422c', shade: '#51301e', blush: '#a8503f' },
};

/** Hair colors. Ids are stored in `profile.avatar.hair_color`. All free. */
export const HAIR_SWATCHES: Readonly<Record<string, HairSwatch>> = {
  chestnut: { base: '#8a5a3b', shade: '#6d442b', light: '#a8714d' },
  espresso: { base: '#3e2c27', shade: '#2b1e1a', light: '#5a423a' },
  honey: { base: '#e0b25e', shade: '#c4934a', light: '#f0cd85' },
  copper: { base: '#bf5f35', shade: '#9c4a27', light: '#d97c50' },
  lavender: { base: '#a48ad0', shade: '#8670b4', light: '#bea8e2' },
  silver: { base: '#cfc9c2', shade: '#b0a9a1', light: '#e6e1db' },
};

export const DEFAULT_SKIN = 'skin_3';
export const DEFAULT_HAIR_COLOR = 'chestnut';

export function skinSwatch(id: string | null | undefined): SkinSwatch {
  return SKIN_SWATCHES[id ?? ''] ?? SKIN_SWATCHES[DEFAULT_SKIN]!;
}

export function hairSwatch(id: string | null | undefined): HairSwatch {
  return HAIR_SWATCHES[id ?? ''] ?? HAIR_SWATCHES[DEFAULT_HAIR_COLOR]!;
}
