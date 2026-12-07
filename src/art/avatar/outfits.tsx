import { PALETTE } from '../style';
import type { AvatarItemArt } from './types';

/**
 * Outfits: the torso from y 86 down to the bottom edge (see src/art/style.ts). Flat style:
 * one body shape, one shade shape on the far (end) shoulder, details in palette colours.
 */

const TORSO = 'M14 122 C15 101 30 90 50 87 C54 92 66 92 70 87 C90 90 105 101 106 122 Z';
const FAR_SHOULDER = 'M85 92 C97 99 105 109 106 122 L95 122 C94 110 91 100 85 92 Z';

/** Moss-green traveller's tunic with a laced V neck. Starter item. */
export const outfitTunic: AvatarItemArt = {
  body: () => (
    <g>
      <path
        d="M14 122 C15 101 30 90 49 87 L60 101 L71 87 C90 90 105 101 106 122 Z"
        fill={PALETTE.moss}
      />
      <path
        d="M84 91 C97 98 105 108 106 122 L94 122 C93 109 90 99 84 91 Z"
        fill={PALETTE.mossShade}
      />
      <path
        d="M49 87 L60 101 L71 87"
        fill="none"
        stroke={PALETTE.oat}
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  ),
};

/** Cozy teal hoodie with the hood resting on the shoulders. */
export const outfitHoodie: AvatarItemArt = {
  back: () => <path d="M30 97 C27 81 41 73 60 74 C79 73 93 81 90 97 Z" fill={PALETTE.tealShade} />,
  body: () => (
    <g>
      <path d={TORSO} fill={PALETTE.teal} />
      <path d={FAR_SHOULDER} fill={PALETTE.tealShade} />
      <path d="M38 122 L42 108 L78 108 L82 122 Z" fill={PALETTE.tealShade} />
    </g>
  ),
  neck: () => (
    <g stroke={PALETTE.cream} strokeWidth="2.6" strokeLinecap="round" fill={PALETTE.cream}>
      <path d="M54.5 93 L53.5 104" />
      <path d="M65.5 93 L66.5 104" />
      <circle cx="53.4" cy="105.5" r="1.4" />
      <circle cx="66.6" cy="105.5" r="1.4" />
    </g>
  ),
};

/** Denim overalls over a cream shirt. */
export const outfitOveralls: AvatarItemArt = {
  body: () => (
    <g>
      <path d={TORSO} fill={PALETTE.cream} />
      <path d={FAR_SHOULDER} fill={PALETTE.creamShade} />
      <path d="M41 99 L35.5 89.5 L42.5 88 L48.5 99 Z" fill={PALETTE.denimShade} />
      <path d="M79 99 L84.5 89.5 L77.5 88 L71.5 99 Z" fill={PALETTE.denimShade} />
      <path d="M40 122 L40 103 Q40 98 45 98 L75 98 Q80 98 80 103 L80 122 Z" fill={PALETTE.denim} />
      <rect x="51.5" y="104" width="17" height="11" rx="3.5" fill={PALETTE.denimShade} />
      <circle cx="45.5" cy="103" r="2.4" fill={PALETTE.honey} />
      <circle cx="74.5" cy="103" r="2.4" fill={PALETTE.honey} />
    </g>
  ),
};

/** Midnight robe sprinkled with tiny stars. Rare. */
export const outfitStarRobe: AvatarItemArt = {
  body: () => (
    <g>
      <path
        d="M14 122 C15 100 30 89 50 86 L62 106 L70 86 C90 89 105 100 106 122 Z"
        fill="#46407a"
      />
      <path d="M84 91 C97 98 105 108 106 122 L94 122 C93 109 90 99 84 91 Z" fill="#383365" />
      <path d="M50 86 L62 106 L58 122 L50 122 C50 108 48 96 50 86 Z" fill="#383365" />
      <path
        d="M50 86 L62 106 L70 86"
        fill="none"
        stroke={PALETTE.honey}
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <g fill={PALETTE.honey}>
        <path d="M30 104 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6Z" />
        <path d="M84 100 l1.3 2.8 2.8 1.3 -2.8 1.3 -1.3 2.8 -1.3 -2.8 -2.8 -1.3 2.8 -1.3Z" />
        <path d="M74 114 l1.1 2.2 2.2 1.1 -2.2 1.1 -1.1 2.2 -1.1 -2.2 -2.2 -1.1 2.2 -1.1Z" />
        <circle cx="40" cy="116" r="1.4" />
        <circle cx="94" cy="114" r="1.4" />
        <circle cx="24" cy="116" r="1.1" />
      </g>
    </g>
  ),
};

/** A chunky lilac knit sweater with a cream roll neck and cable stitches. */
export const outfitKnitSweater: AvatarItemArt = {
  body: () => (
    <g>
      <path d={TORSO} fill={PALETTE.lilac} />
      <path d={FAR_SHOULDER} fill={PALETTE.lilacShade} />
      <path
        d="M52 100 Q56 106 52 112 Q48 118 52 122 M68 100 Q64 106 68 112 Q72 118 68 122"
        fill="none"
        stroke={PALETTE.lilacShade}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <rect x="14" y="114" width="92" height="8" fill={PALETTE.lilacShade} />
    </g>
  ),
  neck: () => (
    <g>
      <rect x="45" y="82" width="30" height="13" rx="6.5" fill={PALETTE.cream} />
      <path
        d="M51 85.5 V91.5 M57 85.5 V91.5 M63 85.5 V91.5 M69 85.5 V91.5"
        stroke={PALETTE.creamShade}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  ),
};

/** A sunny yellow raincoat with toggles and its hood down. */
export const outfitRaincoat: AvatarItemArt = {
  back: () => <path d="M30 96 C26 80 40 72 60 73 C80 72 94 80 90 96 Z" fill={PALETTE.honeyShade} />,
  body: () => (
    <g>
      <path d={TORSO} fill={PALETTE.honey} />
      <path d={FAR_SHOULDER} fill={PALETTE.honeyShade} />
      <rect x="58.5" y="93" width="3" height="29" rx="1.5" fill={PALETTE.honeyShade} />
      <g fill={PALETTE.rust}>
        <rect x="51" y="99" width="7" height="3.6" rx="1.8" />
        <rect x="51" y="107" width="7" height="3.6" rx="1.8" />
        <rect x="51" y="115" width="7" height="3.6" rx="1.8" />
      </g>
    </g>
  ),
  neck: () => (
    <g>
      <path d="M50 87 L58.5 93 L52 99.5 L45.5 92 Z" fill={PALETTE.honey} />
      <path d="M70 87 L61.5 93 L68 99.5 L74.5 92 Z" fill={PALETTE.honeyShade} />
    </g>
  ),
};
