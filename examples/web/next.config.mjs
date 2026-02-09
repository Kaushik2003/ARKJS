import { arkjsNext } from '@arkjs/compiler';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@arkjs/core', '@arkjs/runtime']
};

export default arkjsNext(nextConfig);
