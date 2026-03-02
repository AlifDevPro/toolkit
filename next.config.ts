import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/project-report", destination: "/final-lab-report", permanent: true }];
  },
};

export default nextConfig;
