import React from "react";

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="7" fill="#131823" stroke="#323D54" strokeWidth="1.25" />
      <rect x="8" y="13" width="3" height="10" rx="1.5" fill="#5AB9FC" />
      <rect x="14.5" y="8" width="3" height="16" rx="1.5" fill="#EFF2F7" />
      <rect x="21" y="11" width="3" height="12" rx="1.5" fill="#5AB9FC" fillOpacity="0.65" />
    </svg>
  );
}
