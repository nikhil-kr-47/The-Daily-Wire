/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
  // Some setups (notably projects living inside an iCloud-synced folder on
  // macOS) don't reliably deliver native file-change notifications, which
  // makes `next dev` hang silently. Polling for changes instead avoids that.
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = { poll: 800, aggregateTimeout: 300 };
    }
    return config;
  },
};

module.exports = nextConfig;
