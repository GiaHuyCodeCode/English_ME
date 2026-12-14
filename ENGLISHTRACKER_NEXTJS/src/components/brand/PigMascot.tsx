import React from 'react';

/**
 * Chú heo Chibi — linh vật của Vũ trụ nhà Mê.
 * SVG thuần, không phụ thuộc ảnh; trang trí nên mặc định aria-hidden.
 */
export function PigMascot({ size = 96, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* tai */}
      <path d="M22 30 L16 12 L36 20 Z" fill="#f5a3b8" stroke="#a8556e" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M74 30 L80 12 L60 20 Z" fill="#f5a3b8" stroke="#a8556e" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 26 L20 18 L29 22 Z" fill="#e57896" />
      <path d="M74 26 L76 18 L67 22 Z" fill="#e57896" />
      {/* thân tròn chibi */}
      <ellipse cx="48" cy="82" rx="20" ry="4" fill="#0b1020" opacity=".35" />
      <ellipse cx="48" cy="50" rx="34" ry="30" fill="#ffc2d1" stroke="#a8556e" strokeWidth="2.5" />
      {/* má hồng */}
      <ellipse cx="24" cy="56" rx="6" ry="4" fill="#ff8fab" opacity=".75" />
      <ellipse cx="72" cy="56" rx="6" ry="4" fill="#ff8fab" opacity=".75" />
      {/* mắt long lanh */}
      <ellipse cx="34" cy="46" rx="5" ry="6.5" fill="#2a1a2e" />
      <ellipse cx="62" cy="46" rx="5" ry="6.5" fill="#2a1a2e" />
      <circle cx="35.8" cy="43.5" r="2" fill="#fff" />
      <circle cx="63.8" cy="43.5" r="2" fill="#fff" />
      <circle cx="32.5" cy="48.5" r="1" fill="#fff" />
      <circle cx="60.5" cy="48.5" r="1" fill="#fff" />
      {/* mõm */}
      <ellipse cx="48" cy="58" rx="12" ry="9" fill="#ff9db5" stroke="#a8556e" strokeWidth="2.5" />
      <ellipse cx="43.5" cy="58" rx="2.2" ry="3.2" fill="#a8556e" />
      <ellipse cx="52.5" cy="58" rx="2.2" ry="3.2" fill="#a8556e" />
      {/* ngôi sao nhỏ trên đầu */}
      <path d="M48 10 l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="#f1c583" stroke="#b9853f" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
