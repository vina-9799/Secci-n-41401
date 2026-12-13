/**
 * Static, edge-to-edge watermark strip of the 5 hugging figures for the navy footer.
 */
export function FooterCommunityBanner() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="footer-community-hug-pattern"
            width="210"
            height="104"
            patternUnits="userSpaceOnUse"
          >
            <g
              stroke="rgba(220, 234, 247, 0.14)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            >
              {/* Five heads */}
              <circle cx="29" cy="26" r="12.5" />
              <circle cx="66" cy="26" r="12.5" />
              <circle cx="105" cy="25.5" r="13" />
              <circle cx="144" cy="26" r="12.5" />
              <circle cx="181" cy="26" r="12.5" />

              {/* Left outer figure (#1) */}
              <path d="M12 100V56c0-8.5 6.5-14 16.5-14 7.5 0 13 3.2 16 9" />
              <path d="M35 55l17 19c3 3.3 2.5 8.5-.8 11.2-3 2.5-7.6 2-10.3-1.2l-9-10.5" />
              <path d="M47 75v25" />

              {/* Center-left figure (#2) */}
              <path d="M48 53c4-7 10.5-11 18-11 6.2 0 11 2.2 14.5 6" />
              <path d="M55 68c-3.5-3.5-2.5-9.5 2-11.5" />
              <path d="M84 74v26" />

              {/* Center figure (#3) hugging #2 and #4 */}
              <path d="M84 54c4.5-8 12-12 21-12s16.5 4 21 12" />
              <path d="M90 54l-33 1.5c-4.5.2-7.8 3.6-7.6 8 .2 4.2 3.7 7.4 8 7.3l27-1.2" />
              <path d="M77 69.5l19 16.5c3.2 2.8 8 2.4 10.7-.8 2.6-3 2.1-7.8-1-10.5l-13-11.2" />
              <path d="M120 54l33 1.5c4.5.2 7.8 3.6 7.6 8-.2 4.2-3.7 7.4-8 7.3l-27-1.2" />
              <path d="M133 69.5l-19 16.5c-3.2 2.8-8 2.4-10.7-.8-2.6-3-2.1-7.8 1-10.5l13-11.2" />
              <path d="M126 74v26" />

              {/* Center-right figure (#4) */}
              <path d="M129.5 48c3.5-3.8 8.3-6 14.5-6 7.5 0 14 4 18 11" />
              <path d="M163 75v25" />

              {/* Right outer figure (#5) */}
              <path d="M165.5 51c3-5.8 8.5-9 16-9 10 0 16.5 5.5 16.5 14v44" />
              <path d="M175 55l-17 19c-3 3.3-2.5 8.5.8 11.2 3 2.5 7.6 2 10.3-1.2l9-10.5" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#footer-community-hug-pattern)" />
      </svg>
    </div>
  );
}

/**
 * Single seated pensive character watermark with floating brain & pulsing ground shadow.
 * Shown exclusively in the Forum section using the exact pencil illustration layers.
 */
export function ForumBrainCharacter() {
  return (
    <div
      aria-hidden="true"
      className="w-full pointer-events-none flex justify-center my-2 select-none"
    >
      <div className="relative w-[min(92vw,440px)] sm:w-[580px] md:w-[700px] shrink-0 aspect-square opacity-[0.38]">
        {/* Animated sketchy ground shadow underneath */}
        <img
          src="/assets/psycho/forum-shadow.png"
          alt=""
          className="animate-shadow-pulse pointer-events-none select-none absolute inset-0 w-full h-full object-contain"
          draggable={false}
        />
        {/* Gentle rocking forward-and-back motion anchored at the base */}
        <div className="animate-character-sway pointer-events-none select-none absolute inset-0">
          {/* Seated calm pensive character */}
          <img
            src="/assets/psycho/forum-body.png"
            alt=""
            className="pointer-events-none select-none relative w-full h-full object-contain"
            draggable={false}
          />
          {/* Animated floating brain + wavy cord */}
          <img
            src="/assets/psycho/forum-brain.png"
            alt=""
            className="animate-brain-float pointer-events-none select-none absolute inset-0 w-full h-full object-contain"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Floating/lying figure inside rotating spiral orbital aura + twinkling stars.
 * Displayed when the user goes offline / page loses connection.
 */
export function OfflineAuraIllustration() {
  return (
    <svg
      viewBox="0 0 320 270"
      className="w-64 sm:w-72 h-auto mx-auto select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustración de persona flotando en un aura sin conexión"
    >
      {/* Outer rotating aura rings with soft pastel sky/lavender accents */}
      <g className="animate-aura-spin">
        <path
          d="M52 152c-16-38 18-88 86-106 72-19 138 7 148 54 11 49-38 102-112 117-56 11-110-8-126-44"
          stroke="#72A7D6"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
        <path
          d="M72 184c35 28 96 29 144 2 48-27 65-75 38-106"
          stroke="#A5A2DA"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
        <path
          d="M95 72c48-18 108-12 138 18"
          stroke="#72A7D6"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </g>

      {/* Inner counter-rotating orbital arcs */}
      <g className="animate-aura-spin-rev">
        <path
          d="M84 148c-12-27 15-64 64-77 50-13 96 6 104 38 7 31-24 66-76 77-40 9-80-6-92-38Z"
          stroke="#A5A2DA"
          strokeWidth="2.1"
          strokeDasharray="66 16 42 18"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M104 146c-8-18 12-44 46-52 34-8 66 5 71 26 5 22-18 45-53 52-28 6-55-4-64-26Z"
          stroke="#72A7D6"
          strokeWidth="1.9"
          strokeDasharray="48 14 28 16"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
      </g>

      {/* Three twinkling stars around the aura */}
      <g className="animate-star-twinkle" style={{ animationDelay: '0s' }}>
        <path
          d="M180 100l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7 2.2-4.6Z"
          fill="#E5A93C"
          stroke="#163E62"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
      <g className="animate-star-twinkle" style={{ animationDelay: '0.9s' }}>
        <path
          d="M214 176l2.4 5 5.5.8-4 3.9.9 5.4-4.8-2.6-4.8 2.6.9-5.4-4-3.9 5.5-.8 2.4-5Z"
          fill="#E89AAE"
          stroke="#163E62"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
      <g className="animate-star-twinkle" style={{ animationDelay: '1.7s' }}>
        <path
          d="M111 206l2.3 4.8 5.3.8-3.8 3.7.9 5.2-4.7-2.5-4.7 2.5.9-5.2-3.8-3.7 5.3-.8 2.3-4.8Z"
          fill="#72A7D6"
          stroke="#163E62"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Calm lying/floating figure in the center */}
      <g stroke="#163E62" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {/* Head */}
        <circle cx="201" cy="117" r="10.5" fill="#F1F7FD" />
        {/* Floating torso & limbs */}
        <path
          d="M188 122c-7.5 1.5-15 6.5-21 12l-9-5.5c-4-2.4-8.5 1.5-6 5.2l8.5 7.5c-8 1-17 1.5-23 5-5.5 3.2-9 9.5-12 16-2 4.2 3 7.5 6.8 4.2 4.5-4 7.5-9.5 12-11.5 6-2.5 14-1.5 21.5-3-7 5-15.5 10-21 15.5-4 4-.5 9.5 4.8 8.2 9-2.2 17-9 25-14.5 9-6 17-10.5 21.5-17.5 1 7-1.5 14-6.5 20-3.2 3.8 1.5 8.2 5.5 5 8-6.5 12.5-17 11.5-27.5-.7-7.5-5.5-13.5-12.7-15Z"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  );
}
