import { INK, PALETTE } from '../style';

/**
 * Pets (box 56 x 46, sitting on the bottom edge). Always content and cozy: they never get
 * sad, hungry or sick. Each has a gentle idle motion (CSS classes from art.css). Flat style:
 * no outlines, one shade shape per part, INK only for eyes and mouths.
 */

/** A sleepy ginger cat curled into a loaf, tail swaying. */
export function PetCat() {
  return (
    <g>
      <path
        className="qa-sway"
        d="M46 40 C56 38 56 26 50 22"
        fill="none"
        stroke={PALETTE.peachShade}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <g className="qa-breathe">
        <path d="M6 44 C4 30 14 22 30 22 C44 22 52 30 50 44 Z" fill={PALETTE.peach} />
        <path
          d="M38 23.5 C46 26 51 33 50 44 L40 44 C42 35 41 28 38 23.5 Z"
          fill={PALETTE.peachShade}
        />
        <path d="M8 19 L10 6 L19 13 Z M27 13 L34 5 L36 19 Z" fill={PALETTE.peach} />
        <path d="M11 12 L12 15.5 L15 14 Z M31 10.5 L32.5 15.5 L33.5 13 Z" fill={PALETTE.rose} />
        <ellipse cx="22" cy="24" rx="15" ry="12" fill={PALETTE.peach} />
        <path
          d="M14 24 Q16.5 26.5 19 24 M25 24 Q27.5 26.5 30 24"
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M20.8 28 L23.2 28 L22 29.4 Z" fill={PALETTE.berry} />
        <ellipse cx="13" cy="29" rx="2.8" ry="1.7" fill={PALETTE.rose} />
        <ellipse cx="31" cy="29" rx="2.8" ry="1.7" fill={PALETTE.rose} />
        <ellipse cx="16" cy="43" rx="5" ry="3" fill={PALETTE.cream} />
        <ellipse cx="28" cy="43" rx="5" ry="3" fill={PALETTE.cream} />
      </g>
    </g>
  );
}

/** A round little sky-blue bird that bobs and blinks. */
export function PetBird() {
  return (
    <g className="qa-bob">
      <path
        d="M22 40 L20 45 M32 40 L34 45"
        stroke={PALETTE.honeyShade}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M11 25 C2 25 0 34 7 37 Z" fill={PALETTE.skyShade} />
      <ellipse cx="27" cy="27" rx="18" ry="16" fill={PALETTE.sky} />
      <ellipse cx="29" cy="33" rx="10" ry="7" fill={PALETTE.cream} />
      <path d="M14 28 C12 36 20 40 24 34 C22 30 18 28 14 28 Z" fill={PALETTE.skyShade} />
      <path d="M25 13 C24 8 29 5 32 8 C29 8 27 10 27 13 Z" fill={PALETTE.skyShade} />
      <g className="qa-blink">
        <ellipse cx="33" cy="22" rx="2.2" ry="2.6" fill={INK} />
        <circle cx="33.8" cy="21.1" r="0.8" fill="#fff" />
      </g>
      <path d="M40 23.5 L46.5 26 L40 28.5 Z" fill={PALETTE.honey} />
      <ellipse cx="37" cy="29.5" rx="2.6" ry="1.6" fill={PALETTE.rose} />
    </g>
  );
}

/** A tiny turtle with a mossy shell and a flower on top. */
export function PetTurtle() {
  return (
    <g>
      <g fill={PALETTE.sageShade}>
        <ellipse cx="14" cy="42" rx="5.5" ry="3.8" />
        <ellipse cx="40" cy="42" rx="5.5" ry="3.8" />
      </g>
      <g className="qa-bob">
        <ellipse cx="48" cy="32" rx="7.5" ry="7" fill={PALETTE.sage} />
        <g className="qa-blink">
          <ellipse cx="50" cy="30.5" rx="1.6" ry="2" fill={INK} />
        </g>
        <path
          d="M48.8 35 Q51 36.8 53.2 35"
          fill="none"
          stroke={INK}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
      <g className="qa-breathe">
        <path d="M6 40 C6 22 16 14 27 14 C38 14 46 22 46 40 Z" fill={PALETTE.moss} />
        <path
          d="M33 15.5 C41 19 46 28 46 40 L38 40 C38 30 37 21 33 15.5 Z"
          fill={PALETTE.mossShade}
        />
        <path
          d="M16 38 L19 26 L27 22 L35 26 L38 38 M27 22 L27 15"
          fill="none"
          stroke={PALETTE.mossShade}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <rect x="3" y="38.5" width="46" height="4" rx="2" fill={PALETTE.leafShade} />
        <path d="M18 17 C20 13 24 12 26 14 C28 11 33 12 34 16 Z" fill={PALETTE.leaf} />
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={29 + Math.cos(((a - 90) * Math.PI) / 180) * 2.4}
              cy={10 + Math.sin(((a - 90) * Math.PI) / 180) * 2.4}
              r="2.4"
              fill={PALETTE.rose}
            />
          ))}
          <circle cx="29" cy="10" r="1.7" fill={PALETTE.honey} />
        </g>
      </g>
    </g>
  );
}

/** A round hedgehog with a cozy spiky back, facing right. */
export function PetHedgehog() {
  return (
    <g>
      <g fill={PALETTE.peachShade}>
        <ellipse cx="22" cy="43" rx="5" ry="2.8" />
        <ellipse cx="40" cy="43" rx="5" ry="2.8" />
      </g>
      <g className="qa-breathe">
        <path
          d="M5 42 L3 33 L8 32 L5 24 L11 24 L10 16 L17 18 L19 10 L25 14 L29 7 L34 13 L40 10 L41 17 L47 17 L45 24 L50 27 L46 34 L48 42 Z"
          fill={PALETTE.wood}
          strokeLinejoin="round"
          stroke={PALETTE.wood}
          strokeWidth="1.5"
        />
        <path
          d="M12 36 L14 30 M20 32 L22 25 M28 28 L30 20 M36 26 L38 19"
          stroke={PALETTE.woodShade}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M30 42 C28 31 35 23 45 26 C51 28 55 33 54 37 C53 40 51 42 48 42 Z"
          fill={PALETTE.peach}
        />
        <circle cx="35" cy="26" r="3.2" fill={PALETTE.peachShade} />
        <ellipse cx="40" cy="36" rx="2.8" ry="1.7" fill={PALETTE.rose} />
        <g className="qa-blink">
          <ellipse cx="45" cy="31" rx="2.2" ry="2.6" fill={INK} />
          <circle cx="45.8" cy="30.1" r="0.8" fill="#fff" />
        </g>
        <circle cx="53.5" cy="34" r="1.9" fill={INK} />
        <path
          d="M46 37 Q49 39.5 52 37"
          fill="none"
          stroke={INK}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}
