import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: ['imapflow', 'mailparser', 'nodemailer'],
  experimental: {
    serverActions: {
      bodySizeLimit: '25mb',
    },
  },
  images: {
    unoptimized: true,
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
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.firebasestorage.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.sunsca.ca',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'apnwebworks.ca',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.apnwebworks.ca',
        port: '',
        pathname: '/**',
      }
    ],
  },
  async headers() {
    const isProd = process.env.NODE_ENV === 'production';
    
    const cspHeader = `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://apis.google.com https://www.gstatic.com;
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      img-src 'self' blob: data: https://picsum.photos https://images.unsplash.com https://placehold.co https://lh3.googleusercontent.com https://*.firebasestorage.app https://*.firebasestorage.googleapis.com https://storage.sunsca.ca https://apnwebworks.ca https://www.apnwebworks.ca;
      font-src 'self' data: https://fonts.gstatic.com;
      object-src 'none';
      base-uri 'self';
      form-action 'self';
      frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://checkout.stripe.com;
      connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebase.com https://api.stripe.com https://checkout.stripe.com;
      media-src 'self' https://cdn.freesound.org;
      upgrade-insecure-requests;
    `.replace(/\s{2,}/g, ' ').trim();

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(), geolocation=(), interest-cohort=()',
          },
          ...(isProd ? [
            {
              key: 'Strict-Transport-Security',
              value: 'max-age=31536000; includeSubDomains; preload',
            }
          ] : []),
        ],
      },
    ];
  },
};

export default nextConfig;