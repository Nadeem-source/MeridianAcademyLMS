import React from 'react';

interface CourseArtworkProps {
  themeKey: string;
  title: string;
  category: string;
  className?: string;
}

const PALETTES: Record<string, { bg: string; accent: string; grid: string }> = {
  cs: { bg: '#0B1F3A', accent: '#38BDF8', grid: '#1E3A5F' },
  ai: { bg: '#0A2240', accent: '#0EA5E9', grid: '#1A4472' },
  web: { bg: '#0F294A', accent: '#7DD3FC', grid: '#1E4976' },
  math: { bg: '#081A33', accent: '#38BDF8', grid: '#16355E' },
  data: { bg: '#0D2647', accent: '#0284C7', grid: '#1E467A' },
  science: { bg: '#0B2342', accent: '#60A5FA', grid: '#193C6A' },
  english: { bg: '#102A4C', accent: '#93C5FD', grid: '#1F487E' },
  exams: { bg: '#091E38', accent: '#38BDF8', grid: '#1B3B63' },
  marketing: { bg: '#0E294B', accent: '#0EA5E9', grid: '#204A80' },
  programming: { bg: '#07182E', accent: '#38BDF8', grid: '#15345B' },
};

export const CourseArtwork: React.FC<CourseArtworkProps> = ({
  themeKey,
  title,
  category,
  className = 'h-48 w-full',
}) => {
  const palette = PALETTES[themeKey] || PALETTES.cs;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: palette.bg }}
      aria-label={`${title} — ${category} illustration`}
    >
      <svg
        viewBox="0 0 400 220"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={`grid-${themeKey}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={palette.grid}
              strokeWidth="0.8"
            />
          </pattern>
        </defs>
        <rect width="400" height="220" fill={`url(#grid-${themeKey})`} />

        {themeKey === 'math' || themeKey === 'science' ? (
          <g stroke={palette.accent} fill="none" strokeWidth="1.5" opacity="0.85">
            <circle cx="290" cy="110" r="68" strokeDasharray="4 4" />
            <circle cx="290" cy="110" r="42" />
            <path d="M 190 165 Q 250 40 365 95" strokeWidth="2.2" />
            <line x1="210" y1="110" x2="370" y2="110" strokeOpacity="0.45" />
            <line x1="290" y1="30" x2="290" y2="190" strokeOpacity="0.45" />
          </g>
        ) : themeKey === 'ai' || themeKey === 'data' ? (
          <g stroke={palette.accent} fill="none" strokeWidth="1.5" opacity="0.9">
            <line x1="230" y1="60" x2="295" y2="85" strokeOpacity="0.6" />
            <line x1="230" y1="110" x2="295" y2="85" strokeOpacity="0.6" />
            <line x1="230" y1="160" x2="295" y2="135" strokeOpacity="0.6" />
            <line x1="230" y1="110" x2="295" y2="135" strokeOpacity="0.6" />
            <line x1="295" y1="85" x2="355" y2="110" strokeOpacity="0.8" />
            <line x1="295" y1="135" x2="355" y2="110" strokeOpacity="0.8" />
            <circle cx="230" cy="60" r="8" fill={palette.bg} />
            <circle cx="230" cy="110" r="8" fill={palette.bg} />
            <circle cx="230" cy="160" r="8" fill={palette.bg} />
            <circle cx="295" cy="85" r="9" fill={palette.accent} fillOpacity="0.25" />
            <circle cx="295" cy="135" r="9" fill={palette.accent} fillOpacity="0.25" />
            <circle cx="355" cy="110" r="11" fill={palette.accent} />
          </g>
        ) : (
          <g stroke={palette.accent} fill="none" strokeWidth="1.6" opacity="0.88">
            <rect x="225" y="45" width="135" height="90" rx="6" strokeOpacity="0.7" />
            <line x1="242" y1="68" x2="305" y2="68" strokeWidth="2.5" />
            <line x1="242" y1="84" x2="340" y2="84" strokeOpacity="0.55" />
            <line x1="242" y1="98" x2="320" y2="98" strokeOpacity="0.55" />
            <rect x="242" y="112" width="44" height="10" rx="2" fill={palette.accent} fillOpacity="0.35" stroke="none" />
            <circle cx="330" cy="158" r="24" strokeDasharray="3 3" />
            <path d="M 215 162 L 285 162" strokeOpacity="0.45" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-[#061325]/90 via-[#061325]/30 to-transparent flex flex-col justify-end p-5">
        <span className="text-[11px] font-medium tracking-wide text-sky-300">
          {category}
        </span>
        <p className="mt-1 font-display text-base font-semibold text-white line-clamp-2 leading-snug">
          {title}
        </p>
      </div>
    </div>
  );
};
