"use client";

export const ELF_META = {
  practical: {
    name: "Practical Elf",
    title: "Chief Value Inspector",
    colorHex: "#5fae73",
    bubbleClass: "bg-elf-practical/15 border-elf-practical/60 text-elf-practical",
    badgeClass: "bg-elf-practical/15 text-elf-practical border-elf-practical/30",
    align: "self-start",
  },
  sentimental: {
    name: "Sentimental Elf",
    title: "Keeper of Memories",
    colorHex: "#d98a8a",
    bubbleClass: "bg-elf-sentimental/15 border-elf-sentimental/60 text-elf-sentimental",
    badgeClass: "bg-elf-sentimental/15 text-elf-sentimental border-elf-sentimental/30",
    align: "self-end",
  },
  chaotic: {
    name: "Chaotic Elf",
    title: "Wildcard Specialist",
    colorHex: "#b084e0",
    bubbleClass: "bg-elf-chaotic/15 border-elf-chaotic/60 text-elf-chaotic",
    badgeClass: "bg-elf-chaotic/15 text-elf-chaotic border-elf-chaotic/30",
    align: "self-start",
  },
};

export function ElfAvatar({ elf, size = 40 }) {
  const safeElf = ELF_META[elf] ? elf : "practical";

  if (safeElf === "practical") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
        <circle cx="24" cy="24" r="22" fill="#13251b" stroke="#5fae73" strokeWidth="1.5" />
        {/* Pointed elf ears */}
        <path d="M9 24 L4 19 L11 21 Z" fill="#f3d2b3" />
        <path d="M39 24 L44 19 L37 21 Z" fill="#f3d2b3" />
        {/* Face */}
        <circle cx="24" cy="26" r="11" fill="#f3d2b3" />
        {/* Green workshop cap */}
        <path d="M12 20 Q24 4 36 20 Z" fill="#5fae73" />
        <rect x="11" y="18" width="26" height="4" rx="2" fill="#eae6da" />
        <circle cx="24" cy="7" r="2.5" fill="#e8b65a" />
        {/* Spectacles */}
        <circle cx="19.5" cy="26" r="3.2" fill="none" stroke="#182540" strokeWidth="1.4" />
        <circle cx="28.5" cy="26" r="3.2" fill="none" stroke="#182540" strokeWidth="1.4" />
        <line x1="22.7" y1="26" x2="25.3" y2="26" stroke="#182540" strokeWidth="1.4" />
        <circle cx="19.5" cy="26" r="1" fill="#182540" />
        <circle cx="28.5" cy="26" r="1" fill="#182540" />
        {/* Straight pragmatic mouth */}
        <line x1="21" y1="32" x2="27" y2="31.5" stroke="#8a5a44" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (safeElf === "sentimental") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
        <circle cx="24" cy="24" r="22" fill="#26171b" stroke="#d98a8a" strokeWidth="1.5" />
        <path d="M9 24 L4 19 L11 21 Z" fill="#f5d5be" />
        <path d="M39 24 L44 19 L37 21 Z" fill="#f5d5be" />
        <circle cx="24" cy="26" r="11" fill="#f5d5be" />
        {/* Cozy rose beret/cap */}
        <path d="M11 21 Q24 5 37 21 Z" fill="#d98a8a" />
        <rect x="11" y="18.5" width="26" height="4" rx="2" fill="#f7f5ef" />
        <circle cx="24" cy="7.5" r="2.5" fill="#f7f5ef" />
        {/* Rosy cheeks + warm eyes */}
        <circle cx="17.5" cy="28.5" r="2.2" fill="#e58c8a" opacity="0.55" />
        <circle cx="30.5" cy="28.5" r="2.2" fill="#e58c8a" opacity="0.55" />
        <path d="M18 25.5 Q19.5 23.5 21 25.5" fill="none" stroke="#2c1e1a" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M27 25.5 Q28.5 23.5 30 25.5" fill="none" stroke="#2c1e1a" strokeWidth="1.5" strokeLinecap="round" />
        {/* Warm smile */}
        <path d="M20.5 31 Q24 34 27.5 31" fill="none" stroke="#8a4f4d" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="22" fill="#1e162c" stroke="#b084e0" strokeWidth="1.5" />
      <path d="M9 24 L4 17 L11 21 Z" fill="#f3d2b3" />
      <path d="M39 24 L44 17 L37 21 Z" fill="#f3d2b3" />
      <circle cx="24" cy="26" r="11" fill="#f3d2b3" />
      {/* Crooked jester elf cap */}
      <path d="M12 20 Q18 6 24 12 Q32 4 36 20 Z" fill="#b084e0" />
      <rect x="11" y="18.5" width="26" height="3.8" rx="2" fill="#e8b65a" />
      <circle cx="17" cy="8.5" r="2.2" fill="#e8b65a" />
      <circle cx="32" cy="7.5" r="2.2" fill="#e8b65a" />
      {/* Mischievous wide eyes */}
      <circle cx="19.5" cy="25.5" r="1.8" fill="#182540" />
      <circle cx="28.5" cy="25.5" r="1.8" fill="#182540" />
      <circle cx="20" cy="25" r="0.6" fill="#ffffff" />
      <circle cx="29" cy="25" r="0.6" fill="#ffffff" />
      {/* Big grin */}
      <path d="M19 30.5 Q24 35.5 29 30.5 Z" fill="#ffffff" stroke="#6f438f" strokeWidth="1.2" />
    </svg>
  );
}

export function SantaSeal({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" className="shrink-0">
      <circle cx="28" cy="28" r="26" fill="#18120c" stroke="#e8b65a" strokeWidth="1.8" />
      <circle cx="28" cy="28" r="22" fill="none" stroke="#e8b65a" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.6" />
      {/* Hat */}
      <path d="M16 24 Q28 7 40 24 Z" fill="#c94b4b" />
      <circle cx="39" cy="13" r="3" fill="#f7f5ef" />
      <rect x="15" y="22" width="26" height="5" rx="2.5" fill="#f7f5ef" />
      {/* Face & beard */}
      <circle cx="28" cy="30" r="9" fill="#f5d5be" />
      <path d="M17 31 Q28 48 39 31 Q34 33 28 32 Q22 33 17 31 Z" fill="#f7f5ef" />
      {/* Eyes & rosy nose */}
      <circle cx="24.5" cy="29" r="1.3" fill="#182540" />
      <circle cx="31.5" cy="29" r="1.3" fill="#182540" />
      <circle cx="28" cy="31" r="1.7" fill="#d98a8a" />
    </svg>
  );
}

const CATEGORY_ACCENT = {
  cozy: { bg: "from-[#221814] via-[#17121c] to-[#0f1729]", stroke: "#e8b65a" },
  craft: { bg: "from-[#17211b] via-[#101a2c] to-[#0f1729]", stroke: "#5fae73" },
  tech: { bg: "from-[#101e33] via-[#101a2c] to-[#0b1220]", stroke: "#8ab8e8" },
  books: { bg: "from-[#231922] via-[#13192b] to-[#0f1729]", stroke: "#d98a8a" },
  food: { bg: "from-[#241a12] via-[#181624] to-[#0f1729]", stroke: "#f3cd84" },
  outdoors: { bg: "from-[#12221c] via-[#0e1b26] to-[#0b1220]", stroke: "#5fae73" },
  games: { bg: "from-[#1f1630] via-[#13192b] to-[#0f1729]", stroke: "#b084e0" },
  home: { bg: "from-[#211b15] via-[#151a2b] to-[#0f1729]", stroke: "#e8b65a" },
  style: { bg: "from-[#241621] via-[#151a2b] to-[#0f1729]", stroke: "#d98a8a" },
  wildcard: { bg: "from-[#1d152b] via-[#141b2e] to-[#0f1729]", stroke: "#b084e0" },
};

function CategoryIconPath({ category }) {
  switch (category) {
    case "cozy":
      return (
        <>
          <path d="M18 32h28v10a14 14 0 01-28 0V32z" />
          <path d="M46 34h4a4 4 0 010 8h-4" />
          <path d="M25 22c0-3 3-4 3-7M32 22c0-3 3-4 3-7M39 22c0-3 3-4 3-7" />
        </>
      );
    case "craft":
      return (
        <>
          <path d="M18 44L44 18l4 4L22 48l-6 2 2-6z" />
          <path d="M38 24l4 4" />
          <circle cx="24" cy="22" r="5" />
        </>
      );
    case "tech":
      return (
        <>
          <rect x="16" y="18" width="32" height="22" rx="4" />
          <path d="M24 46h16M32 40v6" />
          <circle cx="32" cy="29" r="4" />
        </>
      );
    case "books":
      return (
        <>
          <path d="M16 20c6-2 12-1 16 3 4-4 10-5 16-3v24c-6-2-12-1-16 3-4-4-10-5-16-3V20z" />
          <line x1="32" y1="23" x2="32" y2="47" />
        </>
      );
    case "food":
      return (
        <>
          <path d="M20 26h24l-2 18a4 4 0 01-4 4H26a4 4 0 01-4-4l-2-18z" />
          <path d="M18 26c0-6 6-10 14-10s14 4 14 10" />
          <circle cx="32" cy="14" r="2" />
        </>
      );
    case "outdoors":
      return (
        <>
          <path d="M14 46L26 22l10 16 6-10 10 18H14z" />
          <circle cx="44" cy="18" r="4" />
        </>
      );
    case "games":
      return (
        <>
          <rect x="16" y="20" width="32" height="24" rx="6" />
          <path d="M24 28v8M20 32h8" />
          <circle cx="39" cy="30" r="1.5" fill="currentColor" />
          <circle cx="43" cy="34" r="1.5" fill="currentColor" />
        </>
      );
    case "home":
      return (
        <>
          <path d="M16 32L32 18l16 14" />
          <path d="M21 28v18h22V28" />
          <rect x="29" y="36" width="6" height="10" />
        </>
      );
    case "style":
      return (
        <>
          <path d="M22 20l10 5 10-5 4 8-6 4v14H24V32l-6-4 4-8z" />
        </>
      );
    default:
      return (
        <>
          <rect x="16" y="26" width="32" height="20" rx="3" />
          <path d="M14 26h36v-6H14z" />
          <line x1="32" y1="20" x2="32" y2="46" />
          <path d="M32 20c-4-6-10-4-8 0M32 20c4-6 10-4 8 0" />
        </>
      );
  }
}

export function GiftPlaceholderArt({ category = "wildcard" }) {
  const theme = CATEGORY_ACCENT[category] || CATEGORY_ACCENT.wildcard;
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg}`}
    >
      {/* Subtle snowflake / sparkle dots */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 200 200"
        aria-hidden="true"
      >
        <circle cx="32" cy="34" r="1.5" fill={theme.stroke} />
        <circle cx="164" cy="44" r="2" fill={theme.stroke} />
        <circle cx="48" cy="160" r="2" fill={theme.stroke} />
        <circle cx="152" cy="154" r="1.5" fill={theme.stroke} />
        <circle cx="100" cy="100" r="64" fill="none" stroke={theme.stroke} strokeWidth="0.6" strokeDasharray="3 5" />
      </svg>

      <svg
        width="76"
        height="76"
        viewBox="0 0 64 64"
        fill="none"
        stroke={theme.stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="relative z-10 drop-shadow-[0_0_12px_rgba(232,182,90,0.2)]"
        aria-hidden="true"
      >
        <CategoryIconPath category={category} />
      </svg>
      <span className="relative z-10 mt-2 text-[11px] uppercase tracking-[0.2em] text-frost-200/45">
        {category}
      </span>
    </div>
  );
}
