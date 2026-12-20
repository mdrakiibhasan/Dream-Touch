import React from 'react';

interface ArtisanIllustrationProps {
  variant: 'organizer' | 'bag';
  title: string;
}

/**
 * Editorial artisan illustrations crafted on a warm woven linen backdrop
 * for catalog pieces rendered without raster photography.
 */
export const ArtisanIllustration: React.FC<ArtisanIllustrationProps> = ({
  variant,
  title,
}) => {
  return (
    <div
      className="woven-backdrop relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      role="img"
      aria-label={title}
    >
      {/* Soft radial studio light pooling behind the illustration */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(251, 248, 243, 0.72) 0%, rgba(235, 223, 205, 0.25) 62%, rgba(196, 169, 126, 0.22) 100%)',
        }}
      />

      {variant === 'organizer' ? (
        <svg
          viewBox="0 0 400 300"
          className="relative w-full h-full max-w-[88%] max-h-[88%]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Mounting hook and cord */}
          <circle cx="200" cy="24" r="4.5" stroke="#8C6E45" strokeWidth="2.5" />
          <path d="M200 28L128 74M200 28L272 74" stroke="#6B5844" strokeWidth="2" strokeLinecap="round" />

          {/* Wooden dowel rod */}
          <rect x="92" y="70" width="216" height="11" rx="5.5" fill="#C8A97E" stroke="#6B5844" strokeWidth="1.5" />
          <path d="M98 73.5H302" stroke="#E5D0B1" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />

          {/* Woven macrame top panel */}
          <path
            d="M112 81H288V154L200 186L112 154V81Z"
            fill="#FBF8F3"
            stroke="#8C6E45"
            strokeWidth="1.5"
          />

          {/* Diamond lattice knots */}
          <g stroke="#B89B72" strokeWidth="1.4" strokeLinecap="round">
            <path d="M126 81L163 118L200 81L237 118L274 81" />
            <path d="M112 118L149 155L200 104L251 155L288 118" />
            <path d="M126 154L163 118L200 155L237 118L274 154" />
            <path d="M163 155L200 184L237 155" stroke="#1800AD" strokeWidth="1.4" opacity="0.85" />
          </g>

          {/* Center decorative diamond knot beads */}
          <circle cx="163" cy="118" r="3.8" fill="#1800AD" />
          <circle cx="200" cy="118" r="4" fill="#C5A888" stroke="#6B5844" strokeWidth="1" />
          <circle cx="237" cy="118" r="3.8" fill="#1800AD" />
          <circle cx="200" cy="155" r="4.5" fill="#C5A888" stroke="#6B5844" strokeWidth="1" />

          {/* Lower wooden dowel for scarves & earrings */}
          <rect x="108" y="196" width="184" height="9" rx="4.5" fill="#C8A97E" stroke="#6B5844" strokeWidth="1.4" />
          <path d="M122 154V196M278 154V196" stroke="#6B5844" strokeWidth="2" />

          {/* Hanging beechwood rings for scarves & jewelry */}
          <g stroke="#9D7A4C" strokeWidth="4.2">
            <circle cx="144" cy="222" r="15" />
            <circle cx="182" cy="222" r="15" />
            <circle cx="220" cy="222" r="15" />
            <circle cx="258" cy="222" r="15" />
          </g>

          {/* Draped soft linen scarf loop through one ring */}
          <path
            d="M174 218C174 246 168 268 176 276C184 282 192 272 190 250C188 232 184 220 184 220"
            fill="#C7C2F0"
            fillOpacity="0.65"
            stroke="#1800AD"
            strokeWidth="1.2"
          />

          {/* Side tassels */}
          <g stroke="#6B5844" strokeWidth="1.4" strokeLinecap="round">
            <path d="M122 205V246M118 205L114 242M126 205L130 242" />
            <path d="M278 205V246M274 205L270 242M282 205L286 242" />
          </g>
          <rect x="116" y="208" width="12" height="5" rx="2" fill="#1800AD" />
          <rect x="272" y="208" width="12" height="5" rx="2" fill="#1800AD" />

          {/* Soft contact shadow */}
          <ellipse cx="200" cy="285" rx="76" ry="5" fill="#9A8568" opacity="0.16" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 400 300"
          className="relative w-full h-full max-w-[88%] max-h-[88%]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Braided shoulder handles */}
          <path
            d="M150 118C150 56 172 34 200 34C228 34 250 56 250 118"
            stroke="#6B5844"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M150 118C150 56 172 34 200 34C228 34 250 56 250 118"
            stroke="#E9DDC9"
            strokeWidth="3.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />

          {/* Main woven bag silhouette */}
          <path
            d="M126 116H274L286 230C288 250 272 266 252 266H148C128 266 112 250 114 230L126 116Z"
            fill="#FBF8F3"
            stroke="#6B5844"
            strokeWidth="2"
          />

          {/* Inner natural jute pouch hint */}
          <path
            d="M138 134H262L270 226C271 239 260 250 247 250H153C140 250 129 239 130 226L138 134Z"
            fill="#DFC8A6"
            fillOpacity="0.45"
          />

          {/* Top braided rim band */}
          <rect x="122" y="110" width="156" height="13" rx="6" fill="#C8A97E" stroke="#6B5844" strokeWidth="1.4" />
          <path d="M132 116.5H268" stroke="#F5EFE6" strokeWidth="1.5" strokeDasharray="8 6" />

          {/* Open lattice diamond macrame knots */}
          <g stroke="#8C6E45" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M134 126L164 156L194 126L224 156L254 126L269 144" />
            <path d="M124 156L154 186L184 156L214 186L244 156L274 186" />
            <path d="M120 186L150 216L180 186L210 216L240 186L270 216L280 206" />
            <path d="M122 216L152 246L182 216L212 246L242 216L272 246" />
          </g>

          {/* Subtle royal blue knot accents */}
          <circle cx="164" cy="156" r="3.2" fill="#1800AD" />
          <circle cx="224" cy="156" r="3.2" fill="#1800AD" />
          <circle cx="180" cy="186" r="3.2" fill="#1800AD" />
          <circle cx="240" cy="186" r="3.2" fill="#1800AD" />

          {/* Side decorative tassel charm */}
          <path d="M274 122C282 132 288 144 288 158" stroke="#6B5844" strokeWidth="1.6" />
          <rect x="283" y="154" width="10" height="5" rx="2" fill="#1800AD" />
          <path d="M285 159L281 182M288 159V185M291 159L295 182" stroke="#6B5844" strokeWidth="1.4" strokeLinecap="round" />

          {/* Grounded shadow */}
          <ellipse cx="200" cy="276" rx="82" ry="7" fill="#9A8568" opacity="0.2" />
        </svg>
      )}

      {/* Subtle corner studio craft label — unboxed */}
      <span className="absolute bottom-3 left-4 text-[11px] tracking-wide text-[#6E6052]">
        Hand-drawn sketch · Custom weave
      </span>
    </div>
  );
};
