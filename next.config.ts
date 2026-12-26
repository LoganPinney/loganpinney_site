import type { NextConfig } from "next";

const depthsPath = "/lab/_vault/depths-a7-9f3c2";

// Only versioned, immutable learning files get attachment and long-lived cache headers.
const downloadHeaders = ["pdf", "zip"].map((extension) => ({
  source: `/downloads/:lesson/:version(v[0-9.]+)/:filename([a-zA-Z0-9._-]+\\.${extension})`,
  headers: [
    { key: "Content-Type", value: `application/${extension}` },
    { key: "Content-Disposition", value: 'attachment; filename=":filename"' },
    { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    { key: "X-Robots-Tag", value: "noindex" },
  ],
}));

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      ...downloadHeaders,
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // Next redirects tolerate trailing slashes by default; keep these exact.
        source: `${depthsPath}((?!/))`,
        destination: `${depthsPath}/`,
        permanent: true,
      },
      {
        source: "/games/skycat((?!/))",
        destination: "/games/skycat/",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // Preserve the original assets while serving current public copy.
      beforeFiles: [
        { source: "/terminal/status.txt", destination: "/status.txt" },
        { source: "/terminal/focus.txt", destination: "/focus.txt" },
      ],
      afterFiles: [
        // next start does not resolve directory indexes for game frames.
        {
          source: "/games/:game(bean-wars|error-404|matrix-escape|skycat|stock-wars|terminal-maintenance)/",
          destination: "/games/:game/index.html",
        },
        {
          source: `${depthsPath}/`,
          destination: `${depthsPath}/index.html`,
        },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
