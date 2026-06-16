import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Scope file tracing to this app. A stray package-lock.json in the parent
  // dir otherwise makes Next infer the workspace root as the whole monorepo
  // and scan every sibling project on startup (hangs dev/build).
  outputFileTracingRoot: __dirname,
  env: {
    NEXT_PUBLIC_API_BASE: process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:3000',
    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:3000',
  },
};

export default nextConfig;
