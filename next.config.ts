import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // exceljs / pg are server-only dependencies
  serverExternalPackages: ["exceljs", "pg"],
};

export default nextConfig;
