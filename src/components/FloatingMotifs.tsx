import type { ReactNode } from 'react';

interface MotifProps {
  className?: string;
}

function PsiWatermark({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      <path
        d="M18 5v26M12 31h12M8.5 11.5c0 7 3.8 11.5 9.5 11.5s9.5-4.5 9.5-11.5M7 11.5c0-1.6 1-2.6 2.4-2.6M29 11.5c0-1.6-1-2.6-2.4-2.6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrainWatermark({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      <path
        d="M18 8.5c-2.8-2.2-7.4-1.1-8.4 2.6-2.5.8-4 3.5-2.9 6.2-1.2 2.4-.2 5.7 2.4 6.8.9 2.8 4 4.3 6.9 3.5.8-.2 1.4-.7 2-1.3.6.6 1.2 1.1 2 1.3 2.9.8 6-.7 6.9-3.5 2.6-1.1 3.6-4.4 2.4-6.8 1.1-2.7-.4-5.4-2.9-6.2-1-3.7-5.6-4.8-8.4-2.6Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M18 8.5v17.8M12 14.5c1.7 0 2.7 1.1 2.7 2.6M24 14.5c-1.7 0-2.7 1.1-2.7 2.6M11.5 20.5c1.6.5 3 0 3.7-1.1M24.5 20.5c-1.6.5-3 0-3.7-1.1"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PuzzleFourPieces({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      {/* Top-left piece */}
      <path
        d="M6.5 11.5c0-2 1.4-3.2 3.2-3.2h6.8v2.7a2.1 2.1 0 1 1 0 4.2v2.8h-2.9a2.1 2.1 0 1 0-4.2 0H6.5v-6.5Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Top-right piece */}
      <path
        d="M16.5 8.3h6.8c1.8 0 3.2 1.2 3.2 3.2v6.5h-2.9a2.1 2.1 0 1 1-4.2 0h-2.9v-2.8a2.1 2.1 0 1 0 0-4.2V8.3Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Bottom-left piece */}
      <path
        d="M6.5 18h2.9a2.1 2.1 0 1 1 4.2 0h2.9v2.8a2.1 2.1 0 1 0 0 4.2v2.7H9.7c-1.8 0-3.2-1.2-3.2-3.2V18Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Detached bottom-right piece */}
      <path
        d="M21.8 20.8l5.5-2c1.1-.4 2.2.2 2.6 1.3l1.8 4.9c.4 1.1-.2 2.2-1.3 2.6l-5.2 1.9c-1.1.4-2.2-.2-2.6-1.3l-1.9-5.1a1.7 1.7 0 0 1 1.1-2.3Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CareHandsGroup({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      {/* Heart above */}
      <path
        d="M18 14s-4.4-2.8-4.4-5.4a2.4 2.4 0 0 1 4.4-1.4 2.4 2.4 0 0 1 4.4 1.4c0 2.6-4.4 5.4-4.4 5.4Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Three small community figures */}
      <circle cx="12.5" cy="17.2" r="2" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="18" cy="16.5" r="2.2" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="23.5" cy="17.2" r="2" stroke="currentColor" strokeWidth="2.1" />
      <path
        d="M9.5 22.5c.6-2 2-3 3.4-3M14.2 23.8c.7-2.4 2.1-3.5 3.8-3.5s3.1 1.1 3.8 3.5M23.1 19.5c1.4 0 2.8 1 3.4 3"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Cradling hands */}
      <path
        d="M5.5 18.5v7.5c0 1.4 1 2.5 2.4 2.5h5.2l-3.4-5.2c-.8-1.2-2.2-1.8-3.4-1.3M30.5 18.5v7.5c0 1.4-1 2.5-2.4 2.5h-5.2l3.4-5.2c.8-1.2 2.2-1.8 3.4-1.3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HuggingPair({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      <circle cx="14.5" cy="10.2" r="3.1" stroke="currentColor" strokeWidth="2.3" />
      <circle cx="20.8" cy="10.5" r="3.1" stroke="currentColor" strokeWidth="2.3" />
      <path
        d="M9.5 28.5v-8.8c0-2.6 2.1-4.5 5-4.5h3.2c2.8 0 5.3 1.7 6.3 4.3M9.5 28.5h15.5l-.8-8.2M13 18.8l9.2 3.2c1.2.4 1.8 1.5 1.4 2.6-.4 1-1.5 1.5-2.6 1.1l-6.8-2.3"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeartHandshake({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      <path
        d="M18 29s-10.5-6.6-10.5-14A5.7 5.7 0 0 1 18 11.2 5.7 5.7 0 0 1 28.5 15C28.5 22.4 18 29 18 29Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 16.5l4.2 3.5c1 .8 2.4.7 3.2-.2l4-4M13.5 22.5l2-2M16 24.5l2-2M18.8 26l1.8-1.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HollowLightbulb({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      {/* Lightbulb body with an inner lightbulb cutout left transparent/blank so the page background shows through */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 5.8a8.4 8.4 0 0 0-5.5 14.7c1 .9 1.7 2.2 1.8 3.6h7.4c.1-1.4.8-2.7 1.8-3.6A8.4 8.4 0 0 0 18 5.8Zm0 3.9a4.6 4.6 0 0 0-3 8.1c.6.6 1 1.4 1.1 2.4h3.8c.1-1 .5-1.8 1.1-2.4a4.6 4.6 0 0 0-3-8.1Z"
        fill="currentColor"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Bulb screw base */}
      <path
        d="M14.7 27h6.6M15.8 30h4.4"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Little curly spark */}
      <path
        d="M27.5 19.5c1.6.3 2.5 1.5 1.8 2.8-.6 1-2 .9-2.3-.1-.3-1 1-1.7 2.1-1 .9.6.8 2.2 1.8 3.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function JusticeScale({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className}>
      {/* Pillar and base */}
      <path
        d="M18 7v19M11.5 29h13M13.5 26h9M8 12.5c3.5-1.5 6.5-1.5 10 0 3.5 1.5 6.5 1.5 10 0"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Left pan */}
      <path
        d="M9 12.6L6 20.5h6l-3-7.9ZM5.5 20.5a3.5 3.5 0 0 0 7 0h-7Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Right pan */}
      <path
        d="M27 12.6L24 20.5h6l-3-7.9ZM23.5 20.5a3.5 3.5 0 0 0 7 0h-7Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface MotifEntry {
  id: string;
  pos: string;
  sizeClass: string;
  delay: string;
  render: (className: string) => ReactNode;
}

const MOTIFS: MotifEntry[] = [
  {
    id: 'puzzle',
    pos: 'top-20 left-2 sm:left-6',
    sizeClass: 'globo-lg',
    delay: '0s',
    render: (c) => <PuzzleFourPieces className={c} />,
  },
  {
    id: 'brain',
    pos: 'top-24 right-2 sm:right-8',
    sizeClass: 'globo-lg',
    delay: '1.2s',
    render: (c) => <BrainWatermark className={c} />,
  },
  {
    id: 'care-hands',
    pos: 'top-[38%] left-2 sm:left-5',
    sizeClass: '',
    delay: '2.5s',
    render: (c) => <CareHandsGroup className={c} />,
  },
  {
    id: 'bulb',
    pos: 'top-[38%] right-3 sm:right-10',
    sizeClass: 'globo-sm',
    delay: '3.6s',
    render: (c) => <HollowLightbulb className={c} />,
  },
  {
    id: 'hug',
    pos: 'top-[60%] left-2 sm:left-8',
    sizeClass: 'globo-lg',
    delay: '0.9s',
    render: (c) => <HuggingPair className={c} />,
  },
  {
    id: 'heart-handshake',
    pos: 'top-[62%] right-2 sm:right-6',
    sizeClass: 'globo-lg',
    delay: '4.1s',
    render: (c) => <HeartHandshake className={c} />,
  },
  {
    id: 'scale',
    pos: 'bottom-20 left-3 sm:left-12',
    sizeClass: '',
    delay: '2.9s',
    render: (c) => <JusticeScale className={c} />,
  },
  {
    id: 'psi',
    pos: 'bottom-22 right-3 sm:right-12',
    sizeClass: 'globo-sm',
    delay: '4.7s',
    render: (c) => <PsiWatermark className={c} />,
  },
];

export function FloatingMotifs() {
  return (
    <div aria-hidden="true">
      {MOTIFS.map(({ id, pos, sizeClass, delay, render }) => (
        <div
          key={id}
          className={`globo ${sizeClass} ${pos}`.trim()}
          style={{ animationDelay: delay }}
        >
          {render('w-9 h-9 md:w-11 md:h-11 text-[#94A3B8]/80')}
        </div>
      ))}
    </div>
  );
}
