import type { NextConfig } from "next";

const configuredApiOrigin = process.env.API_BACKEND_ORIGIN || "http://127.0.0.1:8000";
const apiOrigin = (
  /^https?:\/\//i.test(configuredApiOrigin)
    ? configuredApiOrigin
    : `https://${configuredApiOrigin}`
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  ...(process.env.GITHUB_PAGES === "true"
    ? {
        output: "export" as const,
        basePath: "/Jan-Kalyan-AI",
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        async rewrites() {
          return [{
            source: "/api/:path*",
            destination: `${apiOrigin}/api/:path*`,
          }];
        },
      }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
