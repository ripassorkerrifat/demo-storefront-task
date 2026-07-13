import type { NextConfig } from 'next';

const storageProtocol = (process.env.NEXT_PUBLIC_STORAGE_PROTOCOL || 'https') as 'https' | 'http';
const storageHostname = process.env.NEXT_PUBLIC_STORAGE_HOSTNAME || '';
const storagePort = process.env.NEXT_PUBLIC_STORAGE_PORT || '';
const storagePathname = process.env.NEXT_PUBLIC_STORAGE_PATHNAME || '/**';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Powered-By',
            value: 'Boneek CMS',
          },
        ],
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: "https",
        hostname: "admin.stepupdesign.site",
        port: "",
        pathname: "/storage/uploads/**",
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      ...(storageHostname
        ? [{ protocol: storageProtocol, hostname: storageHostname, port: storagePort, pathname: storagePathname }]
        : []),
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year cache
  },
};

export default nextConfig;