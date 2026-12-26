import { siteUrl } from "@/lib/url";
import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/inscription", "/confidentialite"].map((p) => ({ url: siteUrl + p }));
}
