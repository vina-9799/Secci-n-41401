import type { ReactNode } from 'react';

interface MotifProps {
  className?: string;
}

function PsiOrnamental({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <circle cx="16" cy="15" r="9.5" fill="#62577F" fillOpacity="0.22" />
      <path
        d="M16 4v24M10.5 28h11M7 9.5c0 6.5 3.6 10.5 9 10.5s9-4 9-10.5M5.5 9.5c0-1.5 1-2.5 2.4-2.5M26.5 9.5c0-1.5-1-2.5-2.4-2.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SculptedBrain({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M16 7.5c-2.6-2-6.8-1-7.8 2.4-2.3.7-3.7 3.2-2.7 5.7-1.1 2.2-.2 5.2 2.2 6.2.8 2.6 3.7 4 6.4 3.2.7-.2 1.3-.6 1.9-1.2.6.6 1.2 1 1.9 1.2 2.7.8 5.6-.6 6.4-3.2 2.4-1 3.3-4 2.2-6.2 1-2.5-.4-5-2.7-5.7-1-3.4-5.2-4.4-7.8-2.4Z"
        fill="#62577F"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 7.5v16.3M10.5 13c1.6 0 2.5 1 2.5 2.4M21.5 13c-1.6 0-2.5 1-2.5 2.4M10 18.5c1.5.5 2.8 0 3.4-1M22 18.5c-1.5.5-2.8 0-3.4-1"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EmpathyBubble({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M6 15c0-5 4.5-9 10-9s10 4 10 9-4.5 9-10 9c-1.6 0-3.1-.3-4.5-.9L6.5 26l1.3-4.2C6.7 20 6 17.6 6 15Z"
        fill="#62577F"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 19.8s-4.5-2.8-4.5-5.7a2.5 2.5 0 0 1 4.5-1.5 2.5 2.5 0 0 1 4.5 1.5c0 2.9-4.5 5.7-4.5 5.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CommunityEmbrace({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <circle cx="11" cy="9.5" r="3" fill="#62577F" fillOpacity="0.3" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="21" cy="9.5" r="3" fill="#62577F" fillOpacity="0.3" stroke="currentColor" strokeWidth="2.4" />
      <path
        d="M5.5 24c0-4 2.6-7 5.8-7 2 0 3.7 1 4.7 2.6 1-1.6 2.7-2.6 4.7-2.6 3.2 0 5.8 3 5.8 7"
        fill="#62577F"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 5.2l1.1 1.6L16 8.4l-1.1-1.6L16 5.2Z" fill="currentColor" />
    </svg>
  );
}

function CradledHeart({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M16 17.5s-5-3.1-5-6.2a2.8 2.8 0 0 1 5-1.7 2.8 2.8 0 0 1 5 1.7c0 3.1-5 6.2-5 6.2Z"
        fill="#62577F"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M5 18.5c2.2 0 4.2 1.2 5.4 3.1l2.8 3.4h5.6l2.8-3.4c1.2-1.9 3.2-3.1 5.4-3.1"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7.5 24.5h17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function RadiantBulb({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M16 7a6.8 6.8 0 0 0-4.4 12c.8.7 1.4 1.8 1.4 3h6c0-1.2.6-2.3 1.4-3A6.8 6.8 0 0 0 16 7Z"
        fill="#62577F"
        fillOpacity="0.25"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M13 25h6M14 28h4M16 3v2M6.2 7.2l1.5 1.5M25.8 7.2l-1.5 1.5M4.5 14.5h2M25.5 14.5h2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CommunityTree({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M16 5.5a6.5 6.5 0 0 0-5.8 9.4A4.8 4.8 0 0 0 12 22h8a4.8 4.8 0 0 0 1.8-7.1A6.5 6.5 0 0 0 16 5.5Z"
        fill="#62577F"
        fillOpacity="0.25"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 14v13M16 19l-3.5-2.5M16 17l3.5-2.5M12 27h8"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExpressiveSmile({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <circle
        cx="16"
        cy="16"
        r="10.5"
        fill="#62577F"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <circle cx="12" cy="13.5" r="1.5" fill="currentColor" />
      <circle cx="20" cy="13.5" r="1.5" fill="currentColor" />
      <path
        d="M11 18.5c1.3 2 3.1 3 5 3s3.7-1 5-3"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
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
    id: 'psi',
    pos: 'top-20 left-2 sm:left-6',
    sizeClass: 'globo-lg',
    delay: '0s',
    render: (c) => <PsiOrnamental className={c} />,
  },
  {
    id: 'brain',
    pos: 'top-24 right-2 sm:right-8',
    sizeClass: 'globo-lg',
    delay: '1.2s',
    render: (c) => <SculptedBrain className={c} />,
  },
  {
    id: 'empathy',
    pos: 'top-[38%] left-2 sm:left-5',
    sizeClass: '',
    delay: '2.5s',
    render: (c) => <EmpathyBubble className={c} />,
  },
  {
    id: 'bulb',
    pos: 'top-[38%] right-3 sm:right-10',
    sizeClass: 'globo-sm',
    delay: '3.6s',
    render: (c) => <RadiantBulb className={c} />,
  },
  {
    id: 'community',
    pos: 'top-[60%] left-2 sm:left-8',
    sizeClass: 'globo-lg',
    delay: '0.9s',
    render: (c) => <CommunityEmbrace className={c} />,
  },
  {
    id: 'hands',
    pos: 'top-[62%] right-2 sm:right-6',
    sizeClass: 'globo-lg',
    delay: '4.1s',
    render: (c) => <CradledHeart className={c} />,
  },
  {
    id: 'tree',
    pos: 'bottom-20 left-3 sm:left-12',
    sizeClass: '',
    delay: '2.9s',
    render: (c) => <CommunityTree className={c} />,
  },
  {
    id: 'smile',
    pos: 'bottom-22 right-3 sm:right-12',
    sizeClass: 'globo-sm',
    delay: '4.7s',
    render: (c) => <ExpressiveSmile className={c} />,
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
          {render('w-7 h-7 md:w-8 md:h-8 text-moradoProfundo')}
        </div>
      ))}
    </div>
  );
}
