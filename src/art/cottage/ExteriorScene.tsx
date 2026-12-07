import '../art.css';
import { PALETTE } from '../style';

export interface ExteriorSceneProps {
  /** Cottage tier from `cottageTier(level)`: 0 at levels 1-4, 1 at 5-9, 2 at 10-14, ... */
  tier: number;
  title?: string;
  className?: string;
}

/** The highest tier with new details; later milestones keep the full cottage. */
export const MAX_EXTERIOR_TIER = 6;

function Flower({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <path
        d={`M${x} ${y} L${x} ${y + 8}`}
        stroke={PALETTE.leafShade}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx={x} cy={y} r="3.6" fill={color} />
      <circle cx={x} cy={y} r="1.4" fill={PALETTE.honey} />
    </g>
  );
}

function LitWindow({
  x,
  y,
  w = 22,
  h = 22,
  round = false,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  round?: boolean;
}) {
  return (
    <g>
      {round ? (
        <circle cx={x + w / 2} cy={y + h / 2} r={w / 2 + 2.5} fill={PALETTE.woodShade} />
      ) : (
        <rect
          x={x - 2.5}
          y={y - 2.5}
          width={w + 5}
          height={h + 5}
          rx="4"
          fill={PALETTE.woodShade}
        />
      )}
      {round ? (
        <circle
          cx={x + w / 2}
          cy={y + h / 2}
          r={w / 2}
          style={{ fill: 'var(--qa-window-light)' }}
        />
      ) : (
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx="2.5"
          style={{ fill: 'var(--qa-window-light)' }}
        />
      )}
      <path
        d={`M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2}`}
        stroke={PALETTE.woodShade}
        strokeWidth="2.5"
      />
    </g>
  );
}

/**
 * The cottage from outside. It grows a little at every milestone level: flower boxes and a
 * fence (tier 1), a chimney and stone path (2), a tree and lantern (3), a side room (4),
 * a pond and banner (5) and a star-topped tower (6). Flat style: two flat sky bands, no
 * outlines, one shade shape per part.
 */
export function ExteriorScene({ tier, title, className }: ExteriorSceneProps) {
  const t = Math.max(0, Math.min(MAX_EXTERIOR_TIER, Math.floor(tier)));
  return (
    <svg
      viewBox="0 0 360 240"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      data-tier={t}
    >
      <rect x="0" y="0" width="360" height="240" style={{ fill: 'var(--qa-sky-top)' }} />
      <rect x="0" y="92" width="360" height="148" style={{ fill: 'var(--qa-sky-bottom)' }} />
      <g className="qa-day">
        <circle cx="300" cy="44" r="18" fill={PALETTE.honey} />
        <g fill="#fff">
          <ellipse cx="70" cy="44" rx="22" ry="9" />
          <ellipse cx="88" cy="38" rx="14" ry="9" />
          <ellipse cx="220" cy="30" rx="16" ry="6" />
        </g>
      </g>
      <g className="qa-night">
        <path d="M304 26 A18 18 0 1 0 304 62 A14 14 0 1 1 304 26 Z" fill="#fff4cf" />
        <g fill="#fff4cf">
          {[
            [40, 30],
            [90, 60],
            [150, 22],
            [210, 50],
            [250, 18],
            [340, 80],
            [20, 90],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
          ))}
        </g>
      </g>

      {/* hills and ground */}
      <path
        d="M0 150 Q60 110 130 140 Q200 104 270 136 Q320 118 360 132 L360 240 L0 240 Z"
        style={{ fill: 'var(--qa-hill)' }}
      />
      <path d="M0 178 Q180 160 360 178 L360 240 L0 240 Z" style={{ fill: 'var(--qa-ground)' }} />
      <path
        d="M0 214 Q180 200 360 214 L360 240 L0 240 Z"
        style={{ fill: 'var(--qa-ground-shade)' }}
      />

      {/* tier 5: pond */}
      {t >= 5 && (
        <g>
          <ellipse cx="298" cy="215" rx="41" ry="12" fill={PALETTE.skyShade} />
          <ellipse cx="298" cy="213" rx="38" ry="10" fill={PALETTE.sky} />
          <ellipse cx="288" cy="212" rx="8" ry="3" fill={PALETTE.leaf} />
          <circle cx="291" cy="211" r="2.2" fill={PALETTE.rose} />
        </g>
      )}

      {/* tier 3: tree on the left */}
      {t >= 3 && (
        <g>
          <path
            d="M52 190 L54 140 M54 160 L44 150"
            stroke={PALETTE.bark}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="54" cy="122" r="30" fill={PALETTE.moss} />
          <circle cx="36" cy="138" r="16" fill={PALETTE.moss} />
          <circle cx="72" cy="140" r="16" fill={PALETTE.mossShade} />
          <path
            d="M70 99 C80 106 85 116 84 126 C80 120 74 116 66 116 C70 111 71 105 70 99 Z"
            fill={PALETTE.mossShade}
          />
          <g fill={PALETTE.berry}>
            <circle cx="44" cy="116" r="3.2" />
            <circle cx="64" cy="108" r="3.2" />
            <circle cx="60" cy="132" r="3.2" />
          </g>
        </g>
      )}

      <g transform="translate(180 196) scale(1.22) translate(-180 -196)">
        {/* tier 6: tower behind the right side */}
        {t >= 6 && (
          <g>
            <rect x="212" y="70" width="34" height="86" rx="4" fill={PALETTE.stone} />
            <rect x="234" y="70" width="12" height="86" rx="3" fill={PALETTE.stoneShade} />
            <path d="M206 72 L229 34 L252 72 Z" fill={PALETTE.plum} strokeLinejoin="round" />
            <path d="M229 34 L252 72 L238 72 Z" fill={PALETTE.plumShade} />
            <path
              d="M229 19 l2.6 5.4 5.4 2.6 -5.4 2.6 -2.6 5.4 -2.6 -5.4 -5.4 -2.6 5.4 -2.6Z"
              fill={PALETTE.honey}
            />
            <LitWindow x={221} y={86} w={16} h={20} />
          </g>
        )}

        {/* tier 4: side room on the right */}
        {t >= 4 && (
          <g>
            <rect x="226" y="140" width="56" height="52" rx="3" fill={PALETTE.oat} />
            <rect x="266" y="140" width="16" height="52" rx="3" fill={PALETTE.oatShade} />
            <path d="M218 144 L254 116 L290 144 Z" fill={PALETTE.rust} />
            <path d="M254 116 L290 144 L272 144 Z" fill={PALETTE.rustShade} />
            <LitWindow x={243} y={154} w={22} h={20} />
            <path d="M254 116 L254 101" stroke={PALETTE.woodShade} strokeWidth="2" />
            <path d="M254 101 L265 105.5 L254 110 Z" fill={PALETTE.honey} />
          </g>
        )}

        {/* tier 2: chimney with smoke */}
        {t >= 2 && (
          <g>
            <rect x="198" y="84" width="16" height="34" fill={PALETTE.stone} />
            <rect x="208" y="84" width="6" height="34" fill={PALETTE.stoneShade} />
            <rect x="195" y="79" width="22" height="8" rx="2.5" fill={PALETTE.stoneShade} />
            <g className="qa-bob" fill="#fff" opacity="0.8">
              <circle cx="207" cy="68" r="6" />
              <circle cx="214" cy="58" r="7" />
              <circle cx="224" cy="48" r="8" />
            </g>
          </g>
        )}

        {/* the cottage */}
        <rect x="128" y="122" width="104" height="70" rx="3" fill={PALETTE.cream} />
        <rect x="208" y="122" width="24" height="70" rx="3" fill={PALETTE.creamShade} />
        <rect x="128" y="186" width="104" height="6" rx="2" fill={PALETTE.oatShade} />
        <path
          d="M114 128 C130 104 160 76 180 70 C200 76 230 104 246 128 C238 132 222 130 214 126 C206 132 190 132 180 128 C170 132 154 132 146 126 C138 130 122 132 114 128 Z"
          fill={PALETTE.honey}
        />
        <path
          d="M180 70 C200 76 230 104 246 128 C238 132 222 130 214 126 C210 106 198 86 180 70 Z"
          fill={PALETTE.honeyShade}
        />
        <path
          d="M140 110 Q150 104 158 106 M170 86 Q178 82 186 84"
          fill="none"
          stroke={PALETTE.honeyShade}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* door */}
        <path
          d="M168 192 L168 160 Q168 148 180 148 Q192 148 192 160 L192 192 Z"
          fill={PALETTE.rust}
        />
        <path d="M180 148 Q192 148 192 160 L192 192 L184 192 L184 149 Z" fill={PALETTE.rustShade} />
        <circle cx="187.5" cy="172" r="2" fill={PALETTE.honey} />
        <LitWindow x={140} y={142} round />
        {t >= 2 && <LitWindow x={202} y={142} />}

        {/* tier 1: flower boxes and fence */}
        {t >= 1 && (
          <g>
            <Flower x={142} y={158} color={PALETTE.berry} />
            <Flower x={151} y={156} color={PALETTE.rose} />
            <Flower x={160} y={158} color={PALETTE.lilac} />
            <rect x="136" y="164" width="30" height="8" rx="2.5" fill={PALETTE.wood} />
            <rect x="84" y="182" width="40" height="4" rx="2" fill={PALETTE.woodLight} />
            <rect x="244" y="184" width="40" height="4" rx="2" fill={PALETTE.woodLight} />
            <g fill={PALETTE.cream}>
              {[86, 100, 114].map((x) => (
                <path
                  key={x}
                  d={`M${x} 196 L${x} 176 L${x + 4} 172 L${x + 8} 176 L${x + 8} 196 Z`}
                />
              ))}
              {[246, 260, 274].map((x) => (
                <path
                  key={x}
                  d={`M${x} 198 L${x} 178 L${x + 4} 174 L${x + 8} 178 L${x + 8} 198 Z`}
                />
              ))}
            </g>
          </g>
        )}

        {/* tier 2: stone path */}
        {t >= 2 && (
          <g fill={PALETTE.stone}>
            <ellipse cx="180" cy="200" rx="12" ry="4" />
            <ellipse cx="174" cy="212" rx="13" ry="4.5" />
            <ellipse cx="184" cy="226" rx="15" ry="5" />
          </g>
        )}

        {/* tier 3: lantern post */}
        {t >= 3 && (
          <g>
            <rect x="110.5" y="168" width="3.5" height="48" rx="1.5" fill={PALETTE.slate} />
            <circle
              className="qa-night qa-glow qa-flicker"
              cx="112"
              cy="164"
              r="15"
              fill={PALETTE.honey}
              opacity="0.3"
            />
            <rect
              x="105"
              y="156"
              width="14"
              height="16"
              rx="3"
              style={{ fill: 'var(--qa-window-light)' }}
            />
            <path d="M102.5 157 L112 149.5 L121.5 157 Z" fill={PALETTE.slate} />
          </g>
        )}

        {/* tier 5: banner on the roof */}
        {t >= 5 && (
          <g>
            <path d="M180 70 L180 46" stroke={PALETTE.woodShade} strokeWidth="2" />
            <path className="qa-swing" d="M180 47 L198 51 L180 56 Z" fill={PALETTE.berry} />
          </g>
        )}
      </g>
      {/* flowers in the grass for everyone */}
      <Flower x={30} y={206} color={PALETTE.rose} />
      <Flower x={330} y={192} color={PALETTE.lilac} />
      <Flower x={96} y={218} color={PALETTE.berry} />
    </svg>
  );
}
