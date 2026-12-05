// src/pages/sitemap-index.xml.ts
// Sitemap personalitzat: totes les URLs en un sol fitxer,
// sense sitemap index que apunta a un segon fitxer.

import type { APIRoute } from "astro";
import { sanity } from "../lib/sanity";

const SITE = "https://seoambtalons.cat";

// Pàgines estàtiques conegudes (sense 404 ni API)
const staticPages = [
  { url: "/", priority: "1.0", changefreq: "weekly" },
  { url: "/sobre-mi", priority: "0.8", changefreq: "monthly" },
  { url: "/treballa-amb-mi", priority: "0.9", changefreq: "monthly" },
  { url: "/contacte", priority: "0.7", changefreq: "yearly" },
  { url: "/blog", priority: "0.8", changefreq: "weekly" },
  { url: "/avis-legal", priority: "0.2", changefreq: "yearly" },
  { url: "/politica-privacitat", priority: "0.2", changefreq: "yearly" },
  { url: "/politica-de-cookies", priority: "0.2", changefreq: "yearly" },
  // EN
  { url: "/en", priority: "0.8", changefreq: "weekly" },
  { url: "/en/about", priority: "0.7", changefreq: "monthly" },
  { url: "/en/work-with-me", priority: "0.8", changefreq: "monthly" },
  { url: "/en/contact", priority: "0.6", changefreq: "yearly" },
  { url: "/en/blog", priority: "0.7", changefreq: "weekly" },
  // ES
  { url: "/es", priority: "0.8", changefreq: "weekly" },
  { url: "/es/sobre-mi", priority: "0.7", changefreq: "monthly" },
  { url: "/es/trabaja-conmigo", priority: "0.8", changefreq: "monthly" },
  { url: "/es/contacto", priority: "0.6", changefreq: "yearly" },
  { url: "/es/blog", priority: "0.7", changefreq: "weekly" },
];

function formatDate(date: string | Date): string {
  return new Date(date).toISOString().split("T")[0];
}

function urlEntry(
  loc: string,
  lastmod?: string,
  changefreq = "monthly",
  priority = "0.5"
): string {
  return `
  <url>
    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

export const GET: APIRoute = async () => {
  // Posts del blog (via Sanity)
  let postEntries = "";
  try {
    const posts: { slug: string; publishedAt?: string; _updatedAt?: string }[] =
      await sanity.fetch(`
        *[_type == "post" && defined(slug.current)]{
          "slug": slug.current,
          publishedAt,
          _updatedAt
        }
      `);

    postEntries = posts
      .map((post) => {
        const lastmod = post.publishedAt || post._updatedAt;
        return urlEntry(
          `${SITE}/blog/${post.slug}`,
          lastmod ? formatDate(lastmod) : undefined,
          "monthly",
          "0.7"
        );
      })
      .join("");
  } catch {
    // Si Sanity no és accessible en build, continuem sense posts
  }

  const staticEntries = staticPages
    .map((p) => urlEntry(`${SITE}${p.url}`, undefined, p.changefreq, p.priority))
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${staticEntries}${postEntries}
</urlset>`;

  return new Response(xml.trim(), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
};
