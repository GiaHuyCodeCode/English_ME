import type { MetadataRoute } from 'next';
import { LANGUAGE, LANGUAGE_TITLE } from '@/lib/language';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: `${LANGUAGE.brand} – Luyện tập & Theo dõi ${LANGUAGE_TITLE}`,
    short_name: LANGUAGE.brand,
    description: `Hệ thống theo dõi và luyện tập ${LANGUAGE.name} thông minh`,
    lang: 'vi',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0B1406',
    theme_color: '#0B1406',
    orientation: 'portrait-primary',
    categories: ['education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
