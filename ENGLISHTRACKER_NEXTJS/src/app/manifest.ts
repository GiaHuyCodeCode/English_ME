import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EnglishTracker – Nền Tảng Học Tiếng Anh',
    short_name: 'EnglishTracker',
    description: 'Hệ thống theo dõi và luyện tập tiếng Anh thông minh',
    start_url: '/',
    display: 'standalone',
    background_color: '#050d07',
    theme_color: '#050d07',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/globe.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
