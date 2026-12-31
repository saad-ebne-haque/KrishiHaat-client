import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination:
          "https://krishihaat-server-eulh.onrender.com/api/auth/:path*",
      },
      {
        source: "/api/v1/:path*",
        destination:
          "https://krishihaat-server-eulh.onrender.com/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;