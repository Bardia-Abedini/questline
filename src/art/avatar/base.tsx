import { AVATAR_INK } from '../style';
import type { AvatarArtProps } from './types';

/**
 * The parts every avatar has: neck, ears, head and a friendly face. Drawn by AvatarSvg
 * between the item layers (see the layer order in src/art/style.ts). Flat style: no
 * outlines, one shade shape per part.
 */

export function AvatarNeck({ skin }: AvatarArtProps) {
  return (
    <g>
      <rect x="51.5" y="66" width="17" height="46" rx="7" fill={skin.base} />
      <rect x="51.5" y="75" width="17" height="8" rx="4" fill={skin.shade} />
    </g>
  );
}

export function AvatarHead({ skin }: AvatarArtProps) {
  return (
    <g>
      <circle cx="34.5" cy="57" r="6.2" fill={skin.base} />
      <circle cx="85.5" cy="57" r="6.2" fill={skin.base} />
      <circle cx="34.8" cy="57.3" r="2.8" fill={skin.shade} />
      <circle cx="85.2" cy="57.3" r="2.8" fill={skin.shade} />
      <ellipse cx="60" cy="52" rx="25.5" ry="26" fill={skin.base} />
    </g>
  );
}

export function AvatarFace({ skin }: AvatarArtProps) {
  return (
    <g>
      <ellipse cx="43.5" cy="64.5" rx="5" ry="3.2" fill={skin.blush} opacity="0.55" />
      <ellipse cx="76.5" cy="64.5" rx="5" ry="3.2" fill={skin.blush} opacity="0.55" />
      <ellipse cx="51" cy="56.5" rx="3.3" ry="3.9" fill={AVATAR_INK} />
      <ellipse cx="69" cy="56.5" rx="3.3" ry="3.9" fill={AVATAR_INK} />
      <circle cx="52.2" cy="55" r="1.2" fill="#fff" />
      <circle cx="70.2" cy="55" r="1.2" fill="#fff" />
      <path
        d="M54.2 65.2 Q60 72.6 65.8 65.2 Z"
        fill={AVATAR_INK}
        strokeLinejoin="round"
        stroke={AVATAR_INK}
        strokeWidth="1.4"
      />
      <path d="M57 68.6 Q60 70.4 63 68.6 Q60 66.8 57 68.6 Z" fill="#e9857a" />
    </g>
  );
}

/** Plain shirt shown when no outfit is equipped. */
export function AvatarPlainShirt() {
  return (
    <g>
      <path
        d="M14 122 C15 101 30 90 50 87 C54 91 66 91 70 87 C90 90 105 101 106 122 Z"
        fill="#efe3cf"
      />
      <path d="M85 91.5 C97 98 105 108 106 122 L94 122 C93 109 90 99 85 91.5 Z" fill="#e2d1b4" />
    </g>
  );
}
