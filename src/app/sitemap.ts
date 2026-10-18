import type { MetadataRoute } from "next";
import { absoluteUrl, solutions, cases, services } from "@/lib/site-data";
import { guides } from "@/lib/guides-data";
import { blogPosts } from "@/lib/blog-data";
import { cities } from "@/lib/cities-data";

/**
 * Стабильные lastModified-даты — единственная дата обновления контентного
 * блока. Меняем вручную, когда правим контент (так Google и Яндекс не будут
 * получать «обновлено сейчас» при каждом билде, что ухудшает trust).
 */
const STATIC_PAGES_UPDATED = new Date("2026-05-27");
const SOLUTIONS_UPDATED = new Date("2026-05-27");
const SERVICES_UPDATED = new Date("2026-09-13");

/**
 * Точечные даты для статических страниц, которые правились после общего
 * обновления. Правило: изменил страницу — обнови дату здесь, иначе краулеры
 * не увидят повода вернуться (в сентябре 35 из 40 URL висели с одной датой).
 */
const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-10-18",
  "/about": "2026-10-18",
  "/navilet-ai": "2026-10-18",
  "/expertise": "2026-09-12",
  "/services": "2026-10-18",
  "/products": "2026-10-18",
  "/facts": "2026-10-18",
  "/cities/saint-petersburg": "2026-10-18",
  "/cities/sochi": "2026-10-18",
  "/cities/moscow": "2026-10-18",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths: MetadataRoute.Sitemap = [
    "/",
    "/solutions",
    "/navilet-ai",
    "/products",
    "/cases",
    "/services",
    "/expertise",
    "/guides",
    "/blog",
    "/cities",
    "/about",
    "/facts",
    "/contact",
    "/privacy",
    "/terms",
    "/offer",
  ].map((path) => ({
    url: absoluteUrl(path),
    lastModified: PAGE_UPDATED[path]
      ? new Date(PAGE_UPDATED[path])
      : STATIC_PAGES_UPDATED,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));

  const solutionPaths: MetadataRoute.Sitemap = solutions.map((s) => ({
    url: absoluteUrl(`/solutions/${s.slug}`),
    lastModified: SOLUTIONS_UPDATED,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const casePaths: MetadataRoute.Sitemap = cases.map((c) => ({
    url: absoluteUrl(`/cases/${c.slug}`),
    lastModified: c.dateModifiedISO ? new Date(c.dateModifiedISO) : STATIC_PAGES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const servicePaths: MetadataRoute.Sitemap = services.map((s) => ({
    url: absoluteUrl(`/services/${s.slug}`),
    lastModified: SERVICES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const guidePaths: MetadataRoute.Sitemap = guides.map((g) => ({
    url: absoluteUrl(`/guides/${g.slug}`),
    lastModified: new Date(g.updatedISO),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const blogPaths: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url: absoluteUrl(`/blog/${p.slug}`),
    lastModified: new Date(p.updatedISO ?? p.publishedISO),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const cityPaths: MetadataRoute.Sitemap = cities.map((c) => ({
    url: absoluteUrl(`/cities/${c.slug}`),
    lastModified: PAGE_UPDATED[`/cities/${c.slug}`]
      ? new Date(PAGE_UPDATED[`/cities/${c.slug}`])
      : STATIC_PAGES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticPaths,
    ...solutionPaths,
    ...casePaths,
    ...servicePaths,
    ...guidePaths,
    ...blogPaths,
    ...cityPaths,
  ];
}
