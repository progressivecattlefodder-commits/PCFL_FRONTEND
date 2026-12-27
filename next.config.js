/** @type {import('next').NextConfig} */
if (!process.env.BACKEND_URL) {
  throw new Error('BACKEND_URL is required; copy .env.example to .env.local');
}
const backendUrl = process.env.BACKEND_URL.replace(/\/$/, '');
const backend = new URL(backendUrl);

const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true, 
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: backend.protocol.replace(':', ''),
        hostname: backend.hostname,
        port: backend.port,
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/r/:slug',
        destination: `${backendUrl}/r/:slug`,
      },
    ];
  },
};

module.exports = nextConfig;
