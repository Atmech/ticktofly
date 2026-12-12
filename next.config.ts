import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for Cloudflare Pages; /api/lead lives in functions/.
  output: "export",
  distDir: "dist",
  images: { unoptimized: true },
  reactCompiler: true,
};

export default nextConfig;
