import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/become-companion", "/legal", "/contact"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: "https://vibemate-lemon.vercel.app/sitemap.xml",
  };
}
