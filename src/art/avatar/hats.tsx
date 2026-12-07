/* eslint-disable react-refresh/only-export-components -- art registries export plain objects of small components */
import { PALETTE } from '../style';
import type { AvatarItemArt } from './types';

/** Hats: brim around y 30..38, may rise to y 0 (see src/art/style.ts). Flat style. */

/** Knitted berry beanie with a fluffy pompom. */
export const hatBeanie: AvatarItemArt = {
  hat: () => (
    <g>
      <circle cx="60" cy="12" r="7.5" fill={PALETTE.cream} />
      <path d="M33 40 C32 22 45 14 60 14 C75 14 88 22 87 40 Z" fill={PALETTE.berry} />
      <path d="M69 15 C81 17.5 88 26 87 40 L78 40 C79 29 76 20 69 15 Z" fill={PALETTE.berryShade} />
      <rect x="30" y="34.5" width="60" height="12" rx="6" fill={PALETTE.rose} />
      <path
        d="M39 38 V43 M47 38 V43 M55 38 V43 M65 38 V43 M73 38 V43 M81 38 V43"
        stroke={PALETTE.roseShade}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>
  ),
};

/** A tall, softly bent star-gazer's hat. Rare. */
export const hatWizard: AvatarItemArt = {
  hat: () => (
    <g>
      <ellipse cx="60" cy="35" rx="35" ry="7.5" fill={PALETTE.plumShade} />
      <path
        d="M40 34 C47 24 52 12 58 4 C61 0 68 1 70 5 C71 8 68 9 66 7 C66 16 74 26 80 34 Z"
        fill={PALETTE.plum}
      />
      <path d="M66 7 C66 16 74 26 80 34 L72 34 C68 26 65 17 66 7 Z" fill={PALETTE.plumShade} />
      <path
        d="M41.5 30.5 C50 33 70 33 78.5 30.5 L80 34 C70 37 50 37 40 34 Z"
        fill={PALETTE.honey}
      />
      <path d="M58 13 l2 4.2 4.2 2 -4.2 2 -2 4.2 -2 -4.2 -4.2 -2 4.2 -2Z" fill={PALETTE.honey} />
      <circle cx="51.5" cy="25.5" r="1.5" fill={PALETTE.cream} />
      <circle cx="64.5" cy="27" r="1.3" fill={PALETTE.cream} />
    </g>
  ),
};

function Flower({ x, y, petal, r = 3 }: { x: number; y: number; petal: string; r?: number }) {
  const d = r * 0.95;
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => {
        const rad = ((a - 90) * Math.PI) / 180;
        return (
          <circle
            key={a}
            cx={x + Math.cos(rad) * d}
            cy={y + Math.sin(rad) * d}
            r={r}
            fill={petal}
          />
        );
      })}
      <circle cx={x} cy={y} r={r * 0.75} fill={PALETTE.honey} />
    </g>
  );
}

/** A ring of meadow flowers. */
export const hatFlowerCrown: AvatarItemArt = {
  hat: () => (
    <g>
      <path
        d="M34 42 C39 31 49 26 60 26 C71 26 81 31 86 42"
        fill="none"
        stroke={PALETTE.leafShade}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <g fill={PALETTE.leaf}>
        <ellipse cx="42" cy="32" rx="5" ry="2.6" transform="rotate(-35 42 32)" />
        <ellipse cx="66" cy="25.5" rx="5" ry="2.6" transform="rotate(10 66 25.5)" />
        <ellipse cx="80" cy="34" rx="5" ry="2.6" transform="rotate(40 80 34)" />
      </g>
      <Flower x={37} y={38} petal={PALETTE.rose} />
      <Flower x={48} y={29} petal={PALETTE.lilac} />
      <Flower x={60} y={25.5} petal={PALETTE.berry} r={3.4} />
      <Flower x={72} y={29} petal={PALETTE.lilac} />
      <Flower x={83} y={38} petal={PALETTE.rose} />
    </g>
  ),
};

/** A soft teal beret worn at a jaunty angle. */
export const hatBeret: AvatarItemArt = {
  hat: () => (
    <g>
      <rect x="60" y="8" width="7" height="8" rx="3" fill={PALETTE.tealShade} />
      <path
        d="M32 36 C28 22 44 12 62 14 C80 16 92 26 88 36 C86 42 72 40 60 40 C48 40 34 43 32 36 Z"
        fill={PALETTE.teal}
      />
      <path
        d="M72 15.5 C83 19 91 27 88 36 C87 39 84 40 80 40 C83 32 80 22 72 15.5 Z"
        fill={PALETTE.tealShade}
      />
      <path
        d="M33 37.5 C40 42 80 42 87.5 37 C86 43 72 41 60 41 C48 41 35 44 33 37.5 Z"
        fill={PALETTE.tealShade}
      />
    </g>
  ),
};
