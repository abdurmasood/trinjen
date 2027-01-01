import type { NextConfig } from "next";

// Proxy to the region in NEXT_PUBLIC_POSTHOG_HOST: us.i.posthog.com or eu.i.posthog.com
const apiHost = new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").hostname;
const assetHost = apiHost.replace(".i.posthog.com", "-assets.i.posthog.com");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Keeps links shared before the pages were renamed working.
  async redirects() {
    return [
      {
        source: "/commissions/:slug",
        destination: "/pieces/:slug",
        permanent: true,
      },
    ];
  },
  // Sends PostHog traffic through this site so ad blockers don't drop it.
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: `https://${assetHost}/static/:path*`,
      },
      {
        source: "/ingest/array/:path*",
        destination: `https://${assetHost}/array/:path*`,
      },
      {
        source: "/ingest/:path*",
        destination: `https://${apiHost}/:path*`,
      },
    ];
  },
  // Required for PostHog's trailing-slash API requests.
  skipTrailingSlashRedirect: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
