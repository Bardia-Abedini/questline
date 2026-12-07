/* eslint-disable react-refresh/only-export-components -- art registries export plain objects of small components */
import { AVATAR_INK, PALETTE } from '../style';
import type { AvatarItemArt } from './types';

/**
 * Accessories: glasses on the eyes layer, scarves on the neck layer, earrings on the ears.
 * Flat style: filled shapes; thin lines only for frames and hooks (glasses in AVATAR_INK,
 * jewellery wires in honey shade).
 */

/** Round reading glasses. */
export const accGlasses: AvatarItemArt = {
  eyes: () => (
    <g fill="none" stroke={AVATAR_INK} strokeWidth="2.6" strokeLinecap="round">
      <circle cx="51" cy="56.5" r="7.2" fill="#fff" fillOpacity="0.25" />
      <circle cx="69" cy="56.5" r="7.2" fill="#fff" fillOpacity="0.25" />
      <path d="M58.2 55.2 Q60 53.8 61.8 55.2" />
      <path d="M43.8 55 L36.5 53" />
      <path d="M76.2 55 L83.5 53" />
    </g>
  ),
};

/** A long striped knitted scarf. */
export const accScarf: AvatarItemArt = {
  neck: () => (
    <g>
      <path d="M63.5 89 L70.5 112 Q66 115.5 61 114 L57.5 91 Z" fill={PALETTE.rustShade} />
      <path
        d="M64.8 98.5 L60.3 99.3 M66.8 105.5 L61.8 106.3"
        stroke={PALETTE.cream}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M41 80 C50 86 70 86 79 80 L80 89 C72 97 48 97 40 89 Z" fill={PALETTE.rust} />
      <path
        d="M47 84.5 L46.5 92 M55 86.5 L55 94 M65 86.5 L65 94 M73 84.5 L73.5 92"
        stroke={PALETTE.cream}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  ),
};

function Leaf({ x }: { x: number }) {
  return (
    <g>
      <path
        d={`M${x} 61 L${x} 64.5`}
        stroke={PALETTE.honeyShade}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={`M${x} 64 C${x - 4.4} 67 ${x - 3.4} 72.5 ${x} 74.5 C${x + 3.4} 72.5 ${x + 4.4} 67 ${x} 64 Z`}
        fill={PALETTE.leaf}
      />
      <path d={`M${x} 64 C${x + 3.4} 67 ${x + 3.4} 72 ${x} 74.5 Z`} fill={PALETTE.leafShade} />
    </g>
  );
}

/** Tiny leaf earrings. */
export const accLeafEarrings: AvatarItemArt = {
  eyes: () => (
    <g>
      <Leaf x={34.5} />
      <Leaf x={85.5} />
    </g>
  ),
};

function starPath(cx: number, cy: number, r: number): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.52;
    return `${(cx + Math.cos(a) * rad).toFixed(2)} ${(cy + Math.sin(a) * rad).toFixed(2)}`;
  });
  return `M${pts.join(' L')} Z`;
}

function StarDrop({ x }: { x: number }) {
  return (
    <g>
      <path
        d={`M${x} 61 L${x} 66`}
        stroke={PALETTE.honeyShade}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={starPath(x, 71, 5.6)}
        fill={PALETTE.honey}
        stroke={PALETTE.honey}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Little golden star earrings. */
export const accStarEarrings: AvatarItemArt = {
  eyes: () => (
    <g>
      <StarDrop x={34.5} />
      <StarDrop x={85.5} />
    </g>
  ),
};

/** A rose flower clipped into the hair above the ear. */
export const accFlowerHairclip: AvatarItemArt = {
  eyes: () => (
    <g>
      <ellipse cx="84" cy="45" rx="5" ry="2.6" fill={PALETTE.leaf} transform="rotate(40 84 45)" />
      {[0, 72, 144, 216, 288].map((a) => {
        const rad = ((a - 90) * Math.PI) / 180;
        return (
          <circle
            key={a}
            cx={76 + Math.cos(rad) * 3.7}
            cy={39 + Math.sin(rad) * 3.7}
            r="3.5"
            fill={PALETTE.rose}
          />
        );
      })}
      <circle cx="76" cy="39" r="2.8" fill={PALETTE.honey} />
    </g>
  ),
};
