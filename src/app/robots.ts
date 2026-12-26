import { siteUrl } from "@/lib/url";
import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/app", "/api"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
