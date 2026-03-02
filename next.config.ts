import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/project-report", destination: "/final-lab-report", permanent: true },
      { source: "/cover-page-generator", destination: "/assignment", permanent: true },
      { source: "/pdf-merger", destination: "/pdf-tools", permanent: true },
      { source: "/assignment-editor", destination: "/assignment", permanent: true },
      { source: "/pdf-editor", destination: "/pdf-tools", permanent: true },
    ];
  },
};

export default nextConfig;
