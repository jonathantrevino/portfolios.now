import path from "path";
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Ensures Next.js traces shared workspace packages up to the monorepo root
  outputFileTracingRoot: path.join(import.meta.dirname, "../../"),
  async redirects() {
    return [
      {
        source: "/",
        destination: "/portfolios",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
