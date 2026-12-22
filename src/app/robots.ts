import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Required because the site is a static export (output: "export").
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteConfig.url}/sitemap.xml` };
}
