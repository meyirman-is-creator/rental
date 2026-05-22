import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    formats: ["image/webp", "image/avif"],
  },
  async redirects() {
    return [
      {
        source: "/client/list",
        destination: "/client/vehicles/list",
        permanent: true,
      },
      {
        source: "/client/map",
        destination: "/client/vehicles/map",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
