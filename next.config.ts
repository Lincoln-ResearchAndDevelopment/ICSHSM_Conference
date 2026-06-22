import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Security headers
  async headers() {
    return [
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
};

export default nextConfig;
