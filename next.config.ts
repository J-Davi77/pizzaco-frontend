import type { NextConfig } from "next";

// `npm run build:static` gera a pasta out/ (HTML estático) para hospedagens
// sem Node.js, onde o front e a API PHP ficam no mesmo domínio.
const isStaticExport = process.env.NEXT_OUTPUT === "export";

// Hosts externos permitidos no next/image (URLs relativas são ignoradas).
const remoteHosts = [
  process.env.NEXT_PUBLIC_ASSETS_URL,
  process.env.NEXT_PUBLIC_API_URL,
].flatMap((value) => {
  try {
    return value ? [new URL(value).hostname] : [];
  } catch {
    return [];
  }
});

const nextConfig: NextConfig = {
  ...(isStaticExport && { output: "export" as const, trailingSlash: true }),
  images: {
    ...(isStaticExport && { unoptimized: true }),
    remotePatterns: remoteHosts.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
};

export default nextConfig;
