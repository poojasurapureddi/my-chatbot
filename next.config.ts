import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  /* other config options */
  outputFileTracingRoot: path.join(__dirname, "my-nextjs-app"),
};

export default nextConfig;
