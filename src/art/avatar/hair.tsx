import { PALETTE } from '../style';
import type { AvatarArtProps, AvatarItemArt } from './types';

/**
 * Hair styles, flat style: no outlines, the base colour for the mass of the hair and one
 * `hair.shade` shape on the far (end) side or behind the head. Colors come from the
 * wearer's hair swatch.
 */

/** Short and tidy, with a soft side-swept fringe. Starter item. */
export const hairShort: AvatarItemArt = {
  hair: ({ hair }: AvatarArtProps) => (
    <g>
      <path
        d="M33 58 C30 36 43 22 60 22 C77 22 90 35 87 58 C86 52 84 47 81 44 C73 47 62 45 54 39 C50 44 42 47 37 49 C35 52 34 55 33 58 Z"
        fill={hair.base}
      />
      <path
        d="M81 44 C84 47 86 52 87 58 C89 47 87 37 80 30 C82 35 83 40 81 44 Z"
        fill={hair.shade}
      />
    </g>
  ),
};

/** Long and flowing past the shoulders, parted in the middle. Starter item. */
export const hairLong: AvatarItemArt = {
  back: ({ hair }: AvatarArtProps) => (
    <path
      d="M33 48 C33 30 45 24 60 24 C75 24 87 30 87 48 L91 100 C81 105 71 103 65 98 L55 98 C49 103 39 105 29 100 Z"
      fill={hair.shade}
    />
  ),
  hair: ({ hair }: AvatarArtProps) => (
    <path
      d="M33 64 C30 39 42 23 60 23 C78 23 90 39 87 64 C84 52 78 43 70 38 C66 37 62 34 60 29.5 C58 34 54 37 50 38 C42 43 36 52 33 64 Z"
      fill={hair.base}
    />
  ),
};

/** A soft cloud of curls. */
export const hairCurly: AvatarItemArt = {
  back: ({ hair }: AvatarArtProps) => (
    <g fill={hair.shade}>
      <circle cx="33.5" cy="63" r="8.5" />
      <circle cx="86.5" cy="63" r="8.5" />
      <circle cx="31" cy="52" r="8" />
      <circle cx="89" cy="52" r="8" />
    </g>
  ),
  hair: ({ hair }: AvatarArtProps) => (
    <g>
      <g fill={hair.base}>
        <circle cx="60" cy="33" r="14" />
        <circle cx="37" cy="50" r="8" />
        <circle cx="83" cy="50" r="8" />
        <circle cx="39.5" cy="39" r="9.5" />
        <circle cx="80.5" cy="39" r="9.5" />
        <circle cx="47.5" cy="29" r="10.5" />
        <circle cx="72.5" cy="29" r="10.5" />
        <circle cx="60" cy="23.5" r="11" />
        <circle cx="51" cy="41" r="7" />
        <circle cx="69" cy="41" r="7" />
      </g>
      <g fill={hair.shade}>
        <circle cx="83" cy="44" r="4.5" />
        <circle cx="76" cy="36.5" r="3.6" />
        <circle cx="69" cy="44" r="3.4" />
      </g>
    </g>
  ),
};

/** A round bun on top, tied with a little ribbon. */
export const hairBun: AvatarItemArt = {
  hair: ({ hair }: AvatarArtProps) => (
    <g>
      <circle cx="60" cy="16" r="10.5" fill={hair.base} />
      <path
        d="M66 7.5 C70 10 71.5 14 70.5 18.5 C68 22 64 23.5 60 23.5 C66 20 68 14 66 7.5 Z"
        fill={hair.shade}
      />
      <path
        d="M34 56 C31 37 44 24 60 24 C76 24 89 37 86 56 C83 47 77 41 69 39 C63 41 57 41 51 39 C43 41 37 47 34 56 Z"
        fill={hair.base}
      />
      <path
        d="M80 37 C84 42 86 48 86 56 C88 45 85 35 77 29 C79 32 80 34 80 37 Z"
        fill={hair.shade}
      />
      <rect x="51.5" y="22" width="17" height="6.5" rx="3.25" fill={PALETTE.berry} />
    </g>
  ),
};

/** A chin-length bob with a straight fringe. */
export const hairBob: AvatarItemArt = {
  back: ({ hair }: AvatarArtProps) => (
    <path
      d="M33 46 C32 30 45 25 60 25 C75 25 88 30 87 46 L89 74 C82 80 73 79 68 74 L52 74 C47 79 38 80 31 74 Z"
      fill={hair.shade}
    />
  ),
  hair: ({ hair }: AvatarArtProps) => (
    <path
      d="M33 64 C29 38 42 23 60 23 C78 23 91 38 87 64 C85 54 82 48 78 44 C70 47 50 47 42 44 C38 48 35 54 33 64 Z"
      fill={hair.base}
    />
  ),
};

/** Two plaits over the shoulders, tied with little ribbons. */
export const hairBraids: AvatarItemArt = {
  hair: ({ hair }: AvatarArtProps) => (
    <g>
      {[30, 90].map((x) => {
        const lean = x < 60 ? 1 : -1;
        return (
          <g key={x}>
            <g fill={hair.base}>
              <ellipse cx={x} cy="68" rx="6.2" ry="5.2" />
              <ellipse cx={x + lean} cy="77" rx="5.8" ry="5" />
              <ellipse cx={x} cy="86" rx="5.4" ry="4.8" />
              <ellipse cx={x + lean} cy="94" rx="5" ry="4.4" />
            </g>
            <path
              d={`M${x - 5} 72.5 Q${x} 75 ${x + 5} 72.5 M${x - 4.6} 81.5 Q${x} 84 ${x + 4.6} 81.5 M${x - 4.2} 90 Q${x} 92.4 ${x + 4.2} 90`}
              fill="none"
              stroke={hair.shade}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect x={x - 4.8} y="97" width="9.6" height="5" rx="2.5" fill={PALETTE.berry} />
          </g>
        );
      })}
      <path
        d="M33 62 C29 38 42 23 60 23 C78 23 91 38 87 62 C85 52 80 45 74 41 C68 38 63 36 60 31 C57 36 52 38 46 41 C40 45 35 52 33 62 Z"
        fill={hair.base}
      />
      <path d="M78 34 C83 40 86 47 87 56 C89 45 86 34 78 28 Z" fill={hair.shade} />
    </g>
  ),
};

/** A high ponytail gathered at the back of the head and swinging out to one side. */
export const hairPonytail: AvatarItemArt = {
  back: ({ hair }: AvatarArtProps) => (
    <g>
      <path
        d="M80 27 C99 23 110 40 106 62 C104 74 98 82 91 86 C94 71 93 56 84 45 C82 40 80 34 80 27 Z"
        fill={hair.base}
      />
      <path
        d="M92 36 C101 43 103 57 98 74 C104 63 106 47 100 37 C98 34 95 33 92 36 Z"
        fill={hair.shade}
      />
    </g>
  ),
  hair: ({ hair }: AvatarArtProps) => (
    <g>
      <path
        d="M34 58 C31 38 44 24 60 24 C76 24 89 37 86 58 C84 49 78 42 70 39 C64 41 56 41 50 39 C42 42 36 49 34 58 Z"
        fill={hair.base}
      />
      <ellipse cx="81" cy="30" rx="6.5" ry="5.5" fill={hair.shade} />
      <rect
        x="80"
        y="24.5"
        width="6"
        height="11"
        rx="3"
        fill={PALETTE.berry}
        transform="rotate(-30 82.75 30)"
      />
    </g>
  ),
};

/** A very short, neat buzz cut. */
export const hairBuzz: AvatarItemArt = {
  hair: ({ hair }: AvatarArtProps) => (
    <g>
      <path
        d="M35 55 C32 36 44 24 60 24 C76 24 88 36 85 55 C83 46 79 40 73 37 C66 39 54 39 47 37 C41 40 37 46 35 55 Z"
        fill={hair.base}
      />
      <path
        d="M77 31 C82 36 85 44 85 55 C83 46 79 40 73 37 C75 35 76 33 77 31 Z"
        fill={hair.shade}
      />
      <g fill={hair.shade}>
        <circle cx="47" cy="31" r="1.1" />
        <circle cx="54" cy="28" r="1.1" />
        <circle cx="62" cy="28" r="1.1" />
        <circle cx="69" cy="30" r="1.1" />
        <circle cx="42" cy="39" r="1.1" />
        <circle cx="58" cy="33" r="1.1" />
      </g>
    </g>
  ),
};
