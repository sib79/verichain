import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    // Resolve absolute path to the repository root
    root: path.resolve(__dirname, "../../"),
  },
};

export default nextConfig;
