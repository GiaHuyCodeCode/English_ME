import React from "react";

/** Logo ME ENGLISH: mặt Chú heo Chibi (cùng bộ với icon PWA, public/brand). */
export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/me-pig-c-face.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className="shrink-0 object-contain"
    />
  );
}
