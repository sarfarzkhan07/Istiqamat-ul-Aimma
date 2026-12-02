/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  devIndicators: false,
  
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  serverExternalPackages: [
    'mongoose',
    'bcryptjs',
    'jsonwebtoken',
    'msedge-tts',
    'lamejs',
    'wavefile',
    'mpg123-decoder',
    'web-push',
  ],

  webpack: (config, { isServer }) => {
    config.resolve.extensionAlias = {
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.jsx': ['.tsx', '.jsx'],
    };

    // Resolve canvas and pdfjs-dist issues in Next.js
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
    };

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
        stream: false,
        buffer: false,
      };
    }

    return config;
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/(pdf|quran|bukhari|muslim|abudawud|tirmizi|fatawa|bahar|kanzuliman_english|matali_al_masarrat|fatawa_alamgiri|library)/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/audio/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, must-revalidate',
          },
        ],
      },
      {
        source: '/(pdf.worker.mjs|pdf.worker.min.mjs)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: '/books',
        destination: '/library',
        permanent: true,
      },
      {
        source: '/hadith',
        destination: '/library',
        permanent: true,
      },
      {
        source: '/duas',
        destination: '/azkar',
        permanent: true,
      },
      {
        source: '/dua',
        destination: '/azkar',
        permanent: true,
      },
      {
        source: '/asma-ul-husna',
        destination: '/allah-names',
        permanent: true,
      },
      {
        source: '/asma-e-mustafa',
        destination: '/prophet-names',
        permanent: true,
      },
      {
        source: '/surah-mulk',
        destination: '/surah-al-mulk',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
