import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // Enable optimizations
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

export default nextConfig;
