import path from "path";
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Ensures Next.js traces shared workspace packages up to the monorepo root
  outputFileTracingRoot: path.join(import.meta.dirname, "../../"),
};

export default nextConfig;
