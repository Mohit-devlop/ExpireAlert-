import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["tesseract.js", "pdf-parse", "nodemailer"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
