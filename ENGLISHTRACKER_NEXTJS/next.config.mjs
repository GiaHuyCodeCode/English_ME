/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  // The PvP WebSocket goes through the same address as the site, so phones, tunnels and https all just work
  // without publishing the backend port. BACKEND_INTERNAL_URL is read when the app is built or started.
  async rewrites() {
    const backend = (process.env.BACKEND_INTERNAL_URL || 'http://backend:8080').replace(/\/+$/, '');
    return [{ source: '/ws/pvp', destination: `${backend}/ws/pvp` }];
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
