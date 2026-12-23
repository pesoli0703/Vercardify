import React from "react";

interface VercardifyMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

export function VercardifyMark({ inverted = false, compact = false }: VercardifyMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={inverted ? "#f8981e" : "#17324d"}
        />
        <rect
          x="7"
          y="10"
          width="22"
          height="16"
          rx="3.5"
          stroke={inverted ? "#18120a" : "#fffaf3"}
          strokeWidth="2"
        />
        <path
          d="M12.5 18.2L16 21.6L23.5 14.2"
          stroke={inverted ? "#18120a" : "#f8981e"}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span
          className={`font-display text-xl font-bold tracking-[-0.04em] ${
            inverted ? "text-[#fffaf3]" : "text-[#17324d]"
          }`}
        >
          Ver<span className={inverted ? "text-[#f8981e]" : "text-[#a84f00]"}>cardify</span>
        </span>
      )}
    </span>
  );
}
