import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Student code runs in this page. It may load Python from the CDN, but it cannot send data anywhere else.
  async headers() {
    return [
      {
        source: "/runner.html",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'none'",
              "script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net/pyodide/",
              "worker-src blob:",
              "connect-src https://cdn.jsdelivr.net/pyodide/",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin()(nextConfig);
