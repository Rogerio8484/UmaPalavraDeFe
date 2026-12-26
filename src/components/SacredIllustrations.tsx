import type { ClassicPrayer } from '../types';

interface IconProps {
  className?: string;
}

/** Brand emblem: Open Scripture with luminous botanical cross */
export function BrandBibleCrossMark({ className = 'w-7 h-7' }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="10"
        className="fill-[#E8F5E9] dark:fill-[#1D2F1F] stroke-[#2E7D32]/30 dark:stroke-[#4CAF50]/40"
        strokeWidth="1.5"
      />
      <path
        d="M8.5 13.5C8.5 12.1 9.6 11 11 11H15.5C16.9 11 18 12.1 18 13.5V25C18 24 17 23.2 15.8 23.2H10.5C9.4 23.2 8.5 22.3 8.5 21.2V13.5Z"
        className="fill-white dark:fill-[#152016] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 13.5C27.5 12.1 26.4 11 25 11H20.5C19.1 11 18 12.1 18 13.5V25C18 24 19 23.2 20.2 23.2H25.5C26.6 23.2 27.5 22.3 27.5 21.2V13.5Z"
        className="fill-white dark:fill-[#152016] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M18 6.5V12.5M15.4 9.2H20.6"
        className="stroke-[#B68D3A] dark:stroke-[#E5C168]"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Decorative botanical olive branch divider for devotional cards */
export function OliveBranchDivider({ className = 'w-40 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 180 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 12H72M108 12H168"
        className="stroke-[#2E7D32]/30 dark:stroke-[#66BB6A]/30"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M90 4V20M83 10.5H97"
        className="stroke-[#B68D3A] dark:stroke-[#D9B45A]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M66 12C62 8 56 7 53 10C56 13 62 14 66 12Z"
        className="fill-[#4CAF50]/35 dark:fill-[#66BB6A]/35"
      />
      <path
        d="M114 12C118 8 124 7 127 10C124 13 118 14 114 12Z"
        className="fill-[#4CAF50]/35 dark:fill-[#66BB6A]/35"
      />
    </svg>
  );
}

/** Illustrated Sacred Medallion for Devocional do Dia (Sunrise light over open journal & olive leaf) */
export function DailyDevotionalIllustration({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" className="fill-[#EEF6EC] dark:fill-[#1A291C]" />
      <circle
        cx="32"
        cy="32"
        r="25.5"
        className="stroke-[#C69B3B]/35 dark:stroke-[#E5C168]/30"
        strokeWidth="1.2"
      />
      {/* Warm morning sun rising */}
      <path
        d="M22 30C22 24.5 26.5 20 32 20C37.5 20 42 24.5 42 30"
        className="fill-[#F6DF9F]/70 dark:fill-[#D4A73F]/30 stroke-[#C69B3B] dark:stroke-[#E5C168]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M32 12V16M21 16L23.5 18.5M43 16L40.5 18.5M15.5 25H19M45 25H48.5"
        className="stroke-[#C69B3B] dark:stroke-[#E5C168]"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Open devotional pages */}
      <path
        d="M15 32.5C15 30.8 16.4 29.5 18.2 29.5H27.5C30 29.5 32 31.3 32 33.8V47.5C32 45.8 30.2 44.6 28 44.6H18C16.3 44.6 15 43.3 15 41.6V32.5Z"
        className="fill-white dark:fill-[#141F15] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M49 32.5C49 30.8 47.6 29.5 45.8 29.5H36.5C34 29.5 32 31.3 32 33.8V47.5C32 45.8 33.8 44.6 36 44.6H46C47.7 44.6 49 43.3 49 41.6V32.5Z"
        className="fill-white dark:fill-[#141F15] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Page text lines & botanical leaf accent */}
      <path
        d="M19.5 35.5H27.5M19.5 39.5H25.5M36.5 35.5H44.5M36.5 39.5H42.5"
        className="stroke-[#2E7D32]/50 dark:stroke-[#81C784]/55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M32 47.5C32 43.5 35 41 38.5 40.5C37.8 44 35.4 46.8 32 47.5Z"
        className="fill-[#4CAF50]/65 dark:fill-[#66BB6A]/70"
      />
    </svg>
  );
}

/** Illustrated Sacred Medallion for Evangelho do Dia */
export function GospelIllustration({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" className="fill-[#E8F5E9] dark:fill-[#1B2C1D]" />
      <circle
        cx="32"
        cy="32"
        r="26"
        className="stroke-[#2E7D32]/25 dark:stroke-[#66BB6A]/30"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      {/* Rays of golden light */}
      <path
        d="M32 9V14M20 13L23 17M44 13L41 17M14 23L18.5 25M50 23L45.5 25"
        className="stroke-[#C69B3B] dark:stroke-[#E5C168]"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Open Gospel book */}
      <path
        d="M15 27C15 25 16.8 23.5 19 23.5H27.5C30 23.5 32 25.3 32 27.8V45.5C32 43.8 30.2 42.5 28 42.5H18C16.3 42.5 15 41.2 15 39.5V27Z"
        className="fill-white dark:fill-[#141F15] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M49 27C49 25 47.2 23.5 45 23.5H36.5C34 23.5 32 25.3 32 27.8V45.5C32 43.8 33.8 42.5 36 42.5H46C47.7 42.5 49 41.2 49 39.5V27Z"
        className="fill-white dark:fill-[#141F15] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 29H27.5M19.5 34H27.5M36.5 29H44.5M36.5 34H44.5"
        className="stroke-[#2E7D32]/50 dark:stroke-[#81C784]/55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M32 16.5V23M29 19.5H35"
        className="stroke-[#B68D3A] dark:stroke-[#E5C168]"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Illustrated Sacred Medallion for Oração do Dia (Candle flame & dawn rays) */
export function DailyPrayerIllustration({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" className="fill-[#FBF5E6] dark:fill-[#272115]" />
      <circle
        cx="32"
        cy="32"
        r="25"
        className="stroke-[#C69B3B]/30 dark:stroke-[#E5C168]/30"
        strokeWidth="1.2"
      />
      {/* Warm Halo */}
      <circle cx="32" cy="24" r="10" className="fill-[#F6DF9F]/55 dark:fill-[#D4A73F]/25" />
      {/* Candle Flame */}
      <path
        d="M32 14C32 14 38 20.5 38 25C38 28.3 35.3 31 32 31C28.7 31 26 28.3 26 25C26 20.5 32 14 32 14Z"
        className="fill-[#D49A2A] dark:fill-[#F0C25B]"
      />
      <path
        d="M32 19.5C32 19.5 35 23 35 25.5C35 27.2 33.7 28.5 32 28.5C30.3 28.5 29 27.2 29 25.5C29 23 32 19.5 32 19.5Z"
        className="fill-[#FFF7DF]"
      />
      {/* Candle pillar */}
      <rect
        x="26.5"
        y="33"
        width="11"
        height="17"
        rx="2.5"
        className="fill-white dark:fill-[#23221E] stroke-[#2E7D32] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
      />
      <path
        d="M21 50H43"
        className="stroke-[#2E7D32] dark:stroke-[#66BB6A]"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Illustrated Sacred Medallion for Orações Clássicas (Illuminated Scroll & Cross) */
export function ClassicPrayersIllustration({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" className="fill-[#EEF5EE] dark:fill-[#1A281C]" />
      <rect
        x="18"
        y="14"
        width="28"
        height="36"
        rx="5"
        className="fill-white dark:fill-[#152016] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
      />
      <path
        d="M32 20V31M27.5 24.5H36.5"
        className="stroke-[#B68D3A] dark:stroke-[#E5C168]"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M24 36.5H40M24 41.5H36"
        className="stroke-[#2E7D32]/55 dark:stroke-[#81C784]/55"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="44" cy="44" r="6" className="fill-[#2E7D32] dark:fill-[#4CAF50]" />
      <path
        d="M44 41V47M41 44H47"
        className="stroke-white dark:stroke-[#0F1F11]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Illustrated Sacred Medallion for O Terço (Rosary ring + Crucifix) */
export function RosaryIllustration({ className = 'w-14 h-14' }: IconProps) {
  const beads = [
    [32, 12],
    [40, 14],
    [46, 20],
    [48, 28],
    [45, 36],
    [39, 41],
    [25, 41],
    [19, 36],
    [16, 28],
    [18, 20],
    [24, 14],
  ];
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" className="fill-[#E8F5E9] dark:fill-[#1A2B1D]" />
      <path
        d="M32 12C41 12 48 19 48 28C48 35.5 42 41 32 42C22 41 16 35.5 16 28C16 19 23 12 32 12Z"
        className="stroke-[#2E7D32]/40 dark:stroke-[#66BB6A]/40"
        strokeWidth="1.4"
      />
      {beads.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx === 0 ? 3.2 : 2.5}
          className={
            idx === 0
              ? 'fill-[#C69B3B] dark:fill-[#E5C168]'
              : 'fill-[#2E7D32] dark:fill-[#66BB6A]'
          }
        />
      ))}
      {/* Center Medal & Crucifix */}
      <circle cx="32" cy="43" r="3" className="fill-[#C69B3B] dark:fill-[#E5C168]" />
      <path
        d="M32 46V56M28.5 50H35.5"
        className="stroke-[#1E5E24] dark:stroke-[#A5D6A7]"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Illustrated Sacred Medallion for Santo do Dia */
export function SaintHaloIllustration({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" className="fill-[#FBF5E6] dark:fill-[#242117]" />
      <circle
        cx="32"
        cy="24"
        r="12"
        className="stroke-[#C69B3B] dark:stroke-[#E5C168]"
        strokeWidth="2"
        strokeDasharray="3 2.5"
      />
      <circle
        cx="32"
        cy="25"
        r="6.5"
        className="fill-white dark:fill-[#1A211B] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
      />
      <path
        d="M19 48C20.5 39.5 25.5 35.5 32 35.5C38.5 35.5 43.5 39.5 45 48"
        className="fill-white dark:fill-[#1A211B] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M32 39.5V46.5M29 42.5H35"
        className="stroke-[#B68D3A] dark:stroke-[#E5C168]"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Individual sacred emblem for each Classic Catholic Prayer */
export function ClassicPrayerIcon({
  kind,
  className = 'w-10 h-10',
}: {
  kind: ClassicPrayer['iconKind'];
  className?: string;
}) {
  switch (kind) {
    case 'rose':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#F5EEF3] dark:fill-[#2A1E25]" />
          <circle cx="20" cy="18" r="7" className="stroke-[#9D4E6C] dark:stroke-[#E29EB8]" strokeWidth="1.8" />
          <path
            d="M20 14C22.2 14 23.5 15.8 23.5 17.8C23.5 20.5 20 22 20 22C20 22 16.5 20.5 16.5 17.8C16.5 15.8 17.8 14 20 14Z"
            className="fill-[#9D4E6C]/25 dark:fill-[#E29EB8]/30"
          />
          <path d="M20 25V32M20 28.5C22.5 28.5 24 27 25 25.5" className="stroke-[#2E7D32] dark:stroke-[#66BB6A]" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'dove':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#EAF4F8] dark:fill-[#19282E]" />
          <path
            d="M11 24C14 17 20 14 28 14C25 18 24 21 26 25C22 26 17 26 11 24Z"
            className="fill-white dark:fill-[#243840] stroke-[#2E7D32] dark:stroke-[#81C784]"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M16 18L13 13M21 16L20 11" className="stroke-[#C69B3B] dark:stroke-[#E5C168]" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#E8F5E9] dark:fill-[#1A2A1D]" />
          <path
            d="M20 9L30 13V20.5C30 26 25.8 29.8 20 31.5C14.2 29.8 10 26 10 20.5V13L20 9Z"
            className="fill-white dark:fill-[#142016] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M20 14.5V25.5M16 19H24" className="stroke-[#B68D3A] dark:stroke-[#E5C168]" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'chalice':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#FBF5E6] dark:fill-[#292214]" />
          <circle cx="20" cy="11.5" r="3" className="fill-white dark:fill-[#332A19] stroke-[#C69B3B] dark:stroke-[#E5C168]" strokeWidth="1.6" />
          <path
            d="M13 15.5H27C27 21 24.2 24 20 24C15.8 24 13 21 13 15.5Z"
            className="fill-white dark:fill-[#1D1B17] stroke-[#B68D3A] dark:stroke-[#E5C168]"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M20 24V30M15.5 30H24.5" className="stroke-[#B68D3A] dark:stroke-[#E5C168]" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#FDF3E3] dark:fill-[#2B2013]" />
          <path
            d="M20 9C20 9 27 16 27 22C27 25.9 23.9 29 20 29C16.1 29 13 25.9 13 22C13 16 20 9 20 9Z"
            className="fill-[#D49A2A]/25 stroke-[#C68622] dark:stroke-[#F0C25B]"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M20 17C20 17 23 20.3 23 23C23 24.7 21.7 26 20 26C18.3 26 17 24.7 17 23C17 20.3 20 17 20 17Z"
            className="fill-[#D49A2A] dark:fill-[#F0C25B]"
          />
        </svg>
      );
    case 'olive':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#E8F5E9] dark:fill-[#1A2A1D]" />
          <path d="M12 29C17 22 22 17 28 11" className="stroke-[#1E5E24] dark:stroke-[#66BB6A]" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="17" cy="18" rx="3.2" ry="5" transform="rotate(-35 17 18)" className="fill-[#4CAF50]/35 stroke-[#2E7D32] dark:stroke-[#66BB6A]" strokeWidth="1.4" />
          <ellipse cx="23.5" cy="23.5" rx="3.2" ry="5" transform="rotate(40 23.5 23.5)" className="fill-[#4CAF50]/35 stroke-[#2E7D32] dark:stroke-[#66BB6A]" strokeWidth="1.4" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#E8F5E9] dark:fill-[#1A2A1D]" />
          <path
            d="M10.5 14C10.5 12.6 11.6 11.5 13 11.5H17.5C18.9 11.5 20 12.6 20 14V27.5C20 26.4 19 25.5 17.8 25.5H12.5C11.4 25.5 10.5 24.6 10.5 23.5V14Z"
            className="fill-white dark:fill-[#142016] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
            strokeWidth="1.7"
          />
          <path
            d="M29.5 14C29.5 12.6 28.4 11.5 27 11.5H22.5C21.1 11.5 20 12.6 20 14V27.5C20 26.4 21 25.5 22.2 25.5H27.5C28.6 25.5 29.5 24.6 29.5 23.5V14Z"
            className="fill-white dark:fill-[#142016] stroke-[#1E5E24] dark:stroke-[#66BB6A]"
            strokeWidth="1.7"
          />
        </svg>
      );
    case 'cross':
    default:
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="12" className="fill-[#E8F5E9] dark:fill-[#1A2A1D]" />
          <path d="M20 10V30M13.5 17H26.5" className="stroke-[#1E5E24] dark:stroke-[#66BB6A]" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="20" cy="17" r="2.2" className="fill-[#C69B3B] dark:fill-[#E5C168]" />
        </svg>
      );
  }
}
