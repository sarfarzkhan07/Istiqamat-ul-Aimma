/** @type {import('next').NextConfig} */
const contentSecurityPolicyReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "manifest-src 'self'",
  "worker-src 'self'",
  // 'unsafe-inline' is required without nonces (static rendering) for Next.js App Router hydration scripts,
  // the theme bootstrap script in layout.tsx, and @next/third-parties/google's _next-ga-init inline script.
  // 'wasm-unsafe-eval' allows PDF.js WebAssembly decoders in /pdf.worker.min.mjs without enabling JS eval().
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com",
  // 'unsafe-inline' is required for React inline style attributes used across UI components.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob: https://archive.org https://ia600404.us.archive.org https://ia600607.us.archive.org https://cloud.appwrite.io https://fra.cloud.appwrite.io https://www.googletagmanager.com https://*.google-analytics.com",
  "media-src 'self' https://download.quranicaudio.com https://verses.quran.com https://archive.org https://everyayah.com https://cdn.islamic.network https://server7.mp3quran.net https://server8.mp3quran.net https://server13.mp3quran.net",
  "connect-src 'self' https://fra.cloud.appwrite.io https://cloud.appwrite.io https://api.quran.com https://api.alquran.cloud https://freeipapi.com https://ipapi.co https://ipwho.is https://api.bigdatacloud.net https://nominatim.openstreetmap.org https://archive.org https://ia600404.us.archive.org https://ia600607.us.archive.org https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
].join('; ');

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
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
          {
            key: 'Content-Security-Policy-Report-Only',
            value: contentSecurityPolicyReportOnly,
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
