import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Security + cache headers
  async headers() {
    return [
      {
        // Uploaded assets: no long-term caching — admin edits must show immediately
        source: "/uploads/(.*)",
        headers: [
          { key: "Cache-Control", value: "no-cache, must-revalidate" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },

  images: {
    // Serve remote images directly without the Next.js optimizer
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  // Disable the X-Powered-By header (minor security hardening)
  poweredByHeader: false,

  // Compress responses
  compress: true,

  // Allow HMR and Dev resources from local network IP
  allowedDevOrigins: ["192.168.0.194", "localhost:3000"],

  // Keep server-only packages out of SSR/client bundles — they are only
  // needed when server actions actually run, not during page rendering.
  // Without this, mysql2/nodemailer/resend (and their deps) get pulled
  // into every page's SSR chunk because Server Actions imported by
  // "use client" components are resolved at build time.
  serverExternalPackages: ["mysql2", "nodemailer", "resend"],
};

export default nextConfig;
