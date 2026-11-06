import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import { categoryLabels, getItems } from '../lib/items';

/** sitemap 单一入口：只收录可索引页；/search、/saved 为 noindex，旧 /c/* 已 301 到 /items/c/* */
export const GET: APIRoute = async () => {
  const items = await getItems();
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const day = (date: Date | string) => new Date(date).toISOString().slice(0, 10);
  const latestOf = (dates: Date[]) =>
    dates.reduce((a, b) => (a > b ? a : b), new Date('2026-01-01'));

  // 静态页使用最近一次内容核对日，不与条目 lastmod 混同
  const staticDate = '2026-11-04';
  const latestItem = latestOf(items.map((entry) => entry.data.last_reviewed_at ?? entry.data.updated_at));

  const pages: { path: string; lastmod: string }[] = [
    { path: '/', lastmod: day(latestItem) },
    { path: '/rankings', lastmod: day(latestItem) },
    { path: '/items', lastmod: day(latestItem) },
    { path: '/standards', lastmod: staticDate },
    { path: '/about', lastmod: staticDate },
    { path: '/privacy', lastmod: staticDate },
    { path: '/terms', lastmod: staticDate },
    { path: '/corrections', lastmod: staticDate },
    { path: '/subscribe', lastmod: staticDate },
    { path: '/changelog', lastmod: staticDate },
  ];

  for (const key of Object.keys(categoryLabels)) {
    const inCategory = items.filter((entry) => entry.data.category === key);
    pages.push({
      path: `/items/c/${key}`,
      lastmod: inCategory.length ? day(latestOf(inCategory.map((entry) => entry.data.last_reviewed_at ?? entry.data.updated_at))) : staticDate,
    });
  }

  for (const entry of items) {
    pages.push({
      path: `/items/${entry.id}`,
      // 真实复评日：每件不同，避免全站同一个 buildDate
      lastmod: day(entry.data.last_reviewed_at ?? entry.data.updated_at),
    });
  }

  const seen = new Set<string>();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((page) => (seen.has(page.path) ? false : seen.add(page.path)))
  .map((page) => `  <url><loc>${baseUrl}${page.path}</loc><lastmod>${page.lastmod}</lastmod></url>`)
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
