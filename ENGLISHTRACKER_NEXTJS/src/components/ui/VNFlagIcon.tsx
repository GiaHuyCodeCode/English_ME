'use client';

import React from 'react';

interface VNFlagIconProps {
  className?: string;
  size?: number;
}

export function VNFlagIcon({ className = 'w-4 h-4 inline-block shrink-0', size = 16 }: VNFlagIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 30 20"
      className={`rounded-[2px] shadow-sm align-middle ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Việt Nam</title>
      {/* Red Background */}
      <rect width="30" height="20" fill="#DA251D" />
      {/* Gold 5-pointed Star */}
      <polygon
        fill="#FFFF00"
        points="15,4 16.47,8.53 21.23,8.53 17.38,11.33 18.85,15.86 15,13.06 11.15,15.86 12.62,11.33 8.77,8.53 13.53,8.53"
      />
    </svg>
  );
}
