import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Required because the site is a static export (output: "export").
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteConfig.url, changeFrequency: "monthly", priority: 1 }];
}
