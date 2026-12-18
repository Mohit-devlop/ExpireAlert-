import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showSubtitle?: boolean;
}

/**
 * 100% original ExpireAlert AI emblem in Light White & Warm Cream.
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
        {/* Warm Cream Octagonal Shield with Champagne Border */}
        <path
          d="M24 3L40 9.5V22.5C40 33.2 33.1 41.6 24 45C14.9 41.6 8 33.2 8 22.5V9.5L24 3Z"
          fill="#F5EDE0"
          stroke="#B89F7D"
          strokeWidth="2.4"
        />
        {/* Pure Light White Document Card */}
        <path
          d="M17 15.5C17 14.4 17.9 13.5 19 13.5H26.5L31 18V31.5C31 32.6 30.1 33.5 29 33.5H19C17.9 33.5 17 32.6 17 31.5V15.5Z"
          fill="#FFFFFF"
          stroke="#DFD3C0"
          strokeWidth="1"
        />
        {/* Document Fold */}
        <path d="M26.5 13.5V18H31L26.5 13.5Z" fill="#E6D9C3" />
        {/* Document Lines */}
        <rect x="20" y="20.5" width="8" height="1.8" rx="0.9" fill="#7D6449" />
        <rect x="20" y="24" width="5.5" height="1.8" rx="0.9" fill="#B89F7D" />
        {/* Warm Bronze-Cream Verified Seal */}
        <circle cx="29.5" cy="30" r="6" fill="#8C7153" stroke="#FFFFFF" strokeWidth="1.6" />
        <path
          d="M27.2 30L28.8 31.6L32 28.4"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Top Cream-Gold Alert Beacon */}
        <circle cx="24" cy="8.2" r="2.2" fill="#8C7153" />
      </svg>

      <div className="leading-tight">
        <div
          className={`font-bold tracking-tight ${textSize} ${
            variant === "light" ? "text-[#FAF7F2]" : "text-[#2F2720] dark:text-[#FAF7F2]"
          }`}
        >
          ExpireAlert{" "}
          <span
            className={
              variant === "light"
                ? "text-[#DFD1BA]"
                : "text-[#8C7153] dark:text-[#DFD1BA]"
            }
          >
            AI
          </span>
        </div>
        {showSubtitle && (
          <div
            className={`text-[10px] font-semibold uppercase tracking-widest ${
              variant === "light" ? "text-[#D4C3AA]" : "text-[#8A755C] dark:text-[#D4C3AA]"
            }`}
          >
            Digital Compliance Vault
          </div>
        )}
      </div>
    </div>
  );
}
