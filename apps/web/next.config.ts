import path from "node:path";
import type { NextConfig } from "next";

const requestConfig = "./src/shared/i18n/request.ts";

const nextConfig: NextConfig = {
  output: "standalone",
  sassOptions: {
    loadPaths: [path.join(__dirname, "src/shared/styles")],
  },
  transpilePackages: ["@seenly/db", "@seenly/shared"],
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
    resolveAlias: { "next-intl/config": requestConfig },
  },
  webpack(config) {
    config.resolve.alias["next-intl/config"] = path.resolve(config.context, requestConfig);
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
};

export default nextConfig;
