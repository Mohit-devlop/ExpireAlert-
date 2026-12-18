import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showSubtitle?: boolean;
}

/**
 * 100% original ExpireAlert AI emblem in Black, Warm Cream, and Light White.
 */
export function BrandLogo({
  size = "md",
  variant = "dark",
  showSubtitle = false,
}: BrandLogoProps) {
  const iconDims = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDims} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        {/* Outer Obsidian Black Octagonal Shield with Warm Cream Border */}
        <path
          d="M24 3L40 9.5V22.5C40 33.2 33.1 41.6 24 45C14.9 41.6 8 33.2 8 22.5V9.5L24 3Z"
          fill="#141416"
          stroke="#E6D9C3"
          strokeWidth="2.4"
        />
        {/* Inner Light White Document Card */}
        <path
          d="M17 15.5C17 14.4 17.9 13.5 19 13.5H26.5L31 18V31.5C31 32.6 30.1 33.5 29 33.5H19C17.9 33.5 17 32.6 17 31.5V15.5Z"
          fill="#FCFAF7"
        />
        {/* Document Fold in Cream */}
        <path d="M26.5 13.5V18H31L26.5 13.5Z" fill="#DED3C1" />
        {/* Document Ink Lines */}
        <rect x="20" y="20.5" width="8" height="1.8" rx="0.9" fill="#141416" />
        <rect x="20" y="24" width="5.5" height="1.8" rx="0.9" fill="#78716C" />
        {/* Cream-Bordered Black Verified Seal */}
        <circle cx="29.5" cy="30" r="6" fill="#141416" stroke="#F6F1E7" strokeWidth="1.6" />
        <path
          d="M27.2 30L28.8 31.6L32 28.4"
          stroke="#F6F1E7"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Top Cream Alert Beacon */}
        <circle cx="24" cy="8.2" r="2.2" fill="#EDE4D5" />
      </svg>

      <div className="leading-tight">
        <div
          className={`font-bold tracking-tight ${textSize} ${
            variant === "light" ? "text-[#FAF7F2]" : "text-[#141416] dark:text-[#FAF7F2]"
          }`}
        >
          ExpireAlert{" "}
          <span
            className={
              variant === "light"
                ? "text-[#DFD1BA]"
                : "text-[#6E5C46] dark:text-[#DFD1BA]"
            }
          >
            AI
          </span>
        </div>
        {showSubtitle && (
          <div
            className={`text-[10px] font-semibold uppercase tracking-widest ${
              variant === "light" ? "text-[#C8B394]" : "text-[#7A6B57] dark:text-[#C8B394]"
            }`}
          >
            Digital Compliance Vault
          </div>
        )}
      </div>
    </div>
  );
}
