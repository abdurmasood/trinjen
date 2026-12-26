import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// Commissions are left out while their pages are noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/manifesto", "/privacy", "/terms"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
