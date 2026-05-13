import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl: string =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pulkitkohli.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
