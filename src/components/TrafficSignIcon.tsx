import React from 'react';

export type SignVisualType =
  | 'kids'
  | 'stop'
  | 'no-entry'
  | 'caution'
  | 'no-parking'
  | 'speed-30'
  | 'no-uturn'
  | 'helmet'
  | 'crosswalk'
  | 'no-honk'
  | 'yield';

interface Props {
  type: SignVisualType;
  className?: string;
}

export const TrafficSignIcon: React.FC<Props> = ({ type, className = 'w-20 h-20' }) => {
  switch (type) {
    case 'kids':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Children crossing sign">
          <rect
            x="18"
            y="18"
            width="64"
            height="64"
            rx="6"
            transform="rotate(45 50 50)"
            fill="#FACC15"
            stroke="#1E293B"
            strokeWidth="4"
          />
          <circle cx="43" cy="37" r="4.5" fill="#1E293B" />
          <path d="M38 44 h10 l2 13 h-4 l-1-7 h-3 l-1 7 h-4 z" fill="#1E293B" />
          <path d="M39 57 l-3 12 h4 l3-10 l3 10 h4 l-3-12 z" fill="#1E293B" />
          <circle cx="58" cy="43" r="3.8" fill="#1E293B" />
          <path d="M54 49 h8 l2 10 h-12 z" fill="#1E293B" />
          <path d="M55 59 l-2 10 h3.5 l2.5-8 l2.5 8 h3.5 l-2-10 z" fill="#1E293B" />
        </svg>
      );

    case 'stop':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Stop sign">
          <polygon
            points="32,8 68,8 92,32 92,68 68,92 32,92 8,68 8,32"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
          <polygon
            points="34,12 66,12 88,34 88,66 66,88 34,88 12,66 12,34"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <text
            x="50"
            y="57"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="22"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
            letterSpacing="1"
          >
            STOP
          </text>
        </svg>
      );

    case 'no-entry':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Do not enter sign">
          <circle cx="50" cy="50" r="42" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="20" y="42" width="60" height="16" rx="2" fill="#FFFFFF" />
        </svg>
      );

    case 'caution':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Warning caution sign">
          <polygon
            points="50,10 92,84 8,84"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <rect x="46" y="34" width="8" height="26" rx="4" fill="#1E293B" />
          <circle cx="50" cy="70" r="5" fill="#1E293B" />
        </svg>
      );

    case 'no-parking':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="No parking sign">
          <circle cx="50" cy="50" r="40" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <text
            x="50"
            y="64"
            textAnchor="middle"
            fill="#1E293B"
            fontSize="44"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            P
          </text>
          <line x1="22" y1="22" x2="78" y2="78" stroke="#DC2626" strokeWidth="8" />
        </svg>
      );

    case 'speed-30':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Speed limit 30 sign">
          <circle cx="50" cy="50" r="40" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <text
            x="50"
            y="61"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="34"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            30
          </text>
        </svg>
      );

    case 'no-uturn':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="No U-turn sign">
          <circle cx="50" cy="50" r="40" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <path
            d="M36 68 V42 a14 14 0 0 1 28 0 V60"
            fill="none"
            stroke="#1E293B"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <polygon points="56,56 72,56 64,69" fill="#1E293B" />
          <line x1="22" y1="22" x2="78" y2="78" stroke="#DC2626" strokeWidth="8" />
        </svg>
      );

    case 'helmet':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Wear helmet sign">
          <circle cx="50" cy="50" r="42" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
          <path
            d="M26 54 a24 24 0 0 1 48 0 v6 H56 l-8 -8 H26 z"
            fill="#FFFFFF"
          />
          <path d="M52 62 l12 10" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'crosswalk':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Pedestrian crosswalk sign">
          <rect x="12" y="12" width="76" height="76" rx="10" fill="#2563EB" />
          <polygon points="50,22 80,76 20,76" fill="#FFFFFF" />
          <rect x="30" y="68" width="8" height="6" fill="#1E293B" />
          <rect x="46" y="68" width="8" height="6" fill="#1E293B" />
          <rect x="62" y="68" width="8" height="6" fill="#1E293B" />
          <circle cx="50" cy="37" r="4.5" fill="#1E293B" />
          <path d="M47 43 l3 13 l-6 10 M50 45 l7 8 M50 54 l6 12" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'no-honk':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="No honking sign">
          <circle cx="50" cy="50" r="40" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <path d="M30 50 h16 l18 -11 v22 l-18 -11 z" fill="#1E293B" />
          <path d="M30 50 c-5 0 -5 10 0 10 h8" fill="none" stroke="#1E293B" strokeWidth="4" />
          <line x1="22" y1="22" x2="78" y2="78" stroke="#DC2626" strokeWidth="8" />
        </svg>
      );

    case 'yield':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-label="Give way yield sign">
          <polygon
            points="10,18 90,18 50,86"
            fill="#FFFFFF"
            stroke="#DC2626"
            strokeWidth="10"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
