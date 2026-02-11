import { arkjsNext } from '@arkjs/compiler';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@arkjs/core', '@arkjs/runtime', '@arkjs/ai'],
  webpack: (config) => {
    config.externals = [...(config.externals || []), 'canvas', 'jsdom'];
    return config;
  },
};

export default arkjsNext(nextConfig);
