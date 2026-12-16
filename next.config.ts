import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // One id per Vercel deployment, baked into the server and the browser code at build time. Open
  // tabs compare theirs with /api/version to notice a new release (see UpdateWatcher).
  env: {
    APP_VERSION: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? 'dev',
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // 3D assets (≈29 MB) rarely change: let browsers reuse them for 7 days without asking, then
  // refresh in the background for 30 more. Next serves public/ with max-age=0 by default.
  // When you replace one of these files, give it a NEW file name so visitors get it right away.
  headers() {
    const cacheAssets = [
      { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' },
    ];
    return ['models', 'env', 'textures', 'city'].map((folder) => ({
      source: `/${folder}/:path*`,
      headers: cacheAssets,
    }));
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
