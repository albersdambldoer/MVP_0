import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** OneDrive / cloud-synced folders often break webpack's persistent file cache (ENOENT vendor-chunks). */
function shouldDisableWebpackFileCache() {
  if (process.env.DISABLE_NEXT_WEBPACK_CACHE === "1") return true;
  if (process.env.DISABLE_NEXT_WEBPACK_CACHE === "0") return false;
  const cwd = String(process.cwd()).toLowerCase();
  const root = String(__dirname).toLowerCase();
  return cwd.includes("onedrive") || root.includes("onedrive");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { dev }) => {
    if (dev && shouldDisableWebpackFileCache()) {
      config.cache = false;
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
