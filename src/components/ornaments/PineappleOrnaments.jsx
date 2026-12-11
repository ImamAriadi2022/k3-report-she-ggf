import React from 'react';

export function SidebarPineappleIllustration({ className = '' }) {
  const id = React.useId().replace(/:/g, '');
  const goldId = `pineapple-gold-${id}`;
  const leafId = `pineapple-leaf-${id}`;
  const scaleId = `pineapple-scales-${id}`;
  const shadowId = `pineapple-shadow-${id}`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 360"
      className={`h-[360px] w-[260px] max-w-none ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id={goldId} x1="80" y1="95" x2="190" y2="285" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4C968" />
          <stop offset=".48" stopColor="#D99B26" />
          <stop offset="1" stopColor="#9B6420" />
        </linearGradient>
        <linearGradient id={leafId} x1="130" y1="5" x2="140" y2="115" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9BCB55" />
          <stop offset="1" stopColor="#286442" />
        </linearGradient>
        <pattern id={scaleId} width="27" height="25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M13.5 1 25 12.5 13.5 24 2 12.5 13.5 1Z" stroke="#70461D" strokeOpacity=".34" strokeWidth="1.2" />
          <path d="m13.5 4 7.5 8.5-7.5 8.2L6 12.5 13.5 4Z" stroke="#FFE59A" strokeOpacity=".34" />
          <circle cx="13.5" cy="12.5" r="1.4" fill="#FFF1B8" fillOpacity=".6" />
        </pattern>
        <filter id={shadowId} x="27" y="86" width="220" height="260" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <g opacity=".58" stroke={`url(#${leafId})`} strokeLinecap="round" strokeLinejoin="round">
        <path d="M91 155C35 126 15 108 10 78c35 4 62 22 89 58M98 148C52 106 39 79 43 49c31 14 51 40 65 77M113 139C83 88 79 58 92 29c24 22 36 53 38 91M135 135c-2-62 7-91 30-112 13 30 12 65-7 113M151 142c19-55 39-80 70-89 1 33-13 65-51 101" strokeWidth="14" />
      </g>
      <ellipse cx="135" cy="218" rx="88" ry="111" fill="#071B11" fillOpacity=".32" filter={`url(#${shadowId})`} />
      <path d="M135 103c43 0 78 48 78 107s-35 107-78 107-78-48-78-107 35-107 78-107Z" fill={`url(#${goldId})`} />
      <path d="M135 103c43 0 78 48 78 107s-35 107-78 107-78-48-78-107 35-107 78-107Z" fill={`url(#${scaleId})`} />
      <path d="M78 155c15-27 36-43 60-49M71 174c15-29 35-47 59-58" stroke="#FFF1B8" strokeOpacity=".58" strokeWidth="4" strokeLinecap="round" />
      <path d="M56 216c0 59 35 107 79 107" stroke="#FFE08A" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />

      <g fill={`url(#${leafId})`} stroke="#163E29" strokeOpacity=".62" strokeWidth="2">
        <path d="M125 117C108 77 96 40 106 9c20 25 30 59 33 103Z" />
        <path d="M133 115C129 69 132 30 152 3c10 34 4 74-9 114Z" />
        <path d="M119 118C89 82 65 57 64 25c29 18 49 47 68 83Z" />
        <path d="M143 116c15-42 33-73 62-89-2 34-21 65-53 96Z" />
        <path d="M112 124C72 101 42 88 26 59c34 8 64 28 94 57Z" />
      </g>

      <g fill="none" stroke="#65A30D" strokeLinecap="round" strokeWidth="8" opacity=".56">
        <path d="M0 346c33-45 59-53 89-32-15 35-43 52-89 50M16 360c28-35 50-42 78-25-13 27-37 40-78 38" />
        <path d="M260 355c-37-42-65-47-91-23 18 33 47 47 91 40M246 368c-31-32-54-37-80-17 16 25 40 35 80 26" />
      </g>
    </svg>
  );
}

export function MainWatermarkPattern({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      fill="none"
      style={{ opacity: 0.1 }}
    >
      <g stroke="#84B819" strokeWidth="2">
        <g transform="translate(1070 80) scale(1.15)" opacity=".65">
          <path d="M120 125c53 0 96 60 96 134s-43 134-96 134-96-60-96-134 43-134 96-134Z" />
          <path d="M120 138 94 172l26 32 26-32-26-34Zm0 66-26 33 26 32 26-32-26-33Zm0 65-26 33 26 32 26-32-26-33Zm0 65-23 28m23-28 23 28M120 130c-4-52 1-89 21-119 16 33 14 70 1 113M112 131C83 92 60 66 60 32c33 23 53 54 66 94M130 130c20-43 43-69 76-79-5 35-27 64-68 88M106 136C62 114 30 103 8 74c39 6 72 24 108 54" />
          <path d="M24 249C-18 219-43 212-75 228m75 43c-45-19-75-17-104 4m336-24c43-31 69-36 99-23m-99 66c45-20 75-18 105 2" />
        </g>
        <g transform="translate(175 650) scale(.72)" opacity=".6">
          <path d="M120 125c53 0 96 60 96 134s-43 134-96 134-96-60-96-134 43-134 96-134Z" />
          <path d="M120 138 94 172l26 32 26-32-26-34Zm0 66-26 33 26 32 26-32-26-33Zm0 65-26 33 26 32 26-32-26-33Zm0 65-23 28m23-28 23 28M120 130c-4-52 1-89 21-119 16 33 14 70 1 113M112 131C83 92 60 66 60 32c33 23 53 54 66 94M130 130c20-43 43-69 76-79-5 35-27 64-68 88" />
          <path d="M0 264c-52-41-84-47-121-25m121 62c-48-30-83-31-119-6m359-31c52-37 84-40 121-18m-121 59c48-26 84-24 119 2" />
        </g>
      </g>
      <g stroke="#D99B26" strokeWidth="1.5" opacity=".45">
        <path d="M1200 260 1230 296l-30 34-30-34 30-36Zm0 72 30 34-30 34-30-34 30-34Zm0 70 28 32m-28-32-28 32" />
        <path d="M280 810 302 836l-22 25-22-25 22-26m0 54 22 26-22 24-22-24 22-26" />
      </g>
    </svg>
  );
}
