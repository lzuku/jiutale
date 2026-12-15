import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import { categoryLabels, getItems } from '../lib/items';
import { scenes } from '../data/scenes';
import { compareGroups } from '../data/compare-groups';

/** sitemap 单一入口：只收录可索引页；/search、/saved 为 noindex，旧 /c/* 已 301 到 /items/c/* */
export const GET: APIRoute = async () => {
  const items = await getItems();
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const day = (date: Date | string) => new Date(date).toISOString().slice(0, 10);
  const latestOf = (dates: Date[]) =>
    dates.reduce((a, b) => (a > b ? a : b), new Date('2026-01-01'));

  // 静态页各自记录最后一次实质内容改动日，不共用同一个 buildDate。
  // 改页面正文、口径或说明时同步更新对应日期。
  const staticLastmod: Record<string, string> = {
    '/': '2026-12-11',
    '/standards': '2026-11-11',
    '/about': '2026-11-11',
    '/privacy': '2026-11-11',
    '/terms': '2026-11-05',
    '/corrections': '2026-11-11',
    '/subscribe': '2026-11-05',
    '/changelog': '2026-11-11',
    '/changes': '2026-11-12',
    '/data': '2026-11-12',
    '/scenes': '2026-12-12',
    '/compare': '2026-12-15',
  };
  const localToday = (() => {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  })();
  // 任何来源的日期都不超过构建当天，避免输出未来时间
  const safeDay = (date: Date | string) => {
    const value = day(date);
    return value > localToday ? localToday : value;
  };
  const latestItem = latestOf(items.map((entry) => entry.data.last_reviewed_at ?? entry.data.updated_at));

  const pages: { path: string; lastmod: string }[] = [
    { path: '/', lastmod: safeDay(staticLastmod['/']) },
    { path: '/rankings', lastmod: safeDay(latestItem) },
    { path: '/items', lastmod: safeDay(latestItem) },
    { path: '/standards', lastmod: safeDay(staticLastmod['/standards']) },
    { path: '/about', lastmod: safeDay(staticLastmod['/about']) },
    { path: '/privacy', lastmod: safeDay(staticLastmod['/privacy']) },
    { path: '/terms', lastmod: safeDay(staticLastmod['/terms']) },
    { path: '/corrections', lastmod: safeDay(staticLastmod['/corrections']) },
    { path: '/subscribe', lastmod: safeDay(staticLastmod['/subscribe']) },
    { path: '/changelog', lastmod: safeDay(staticLastmod['/changelog']) },
    { path: '/changes', lastmod: safeDay(staticLastmod['/changes']) },
    { path: '/data', lastmod: safeDay(staticLastmod['/data']) },
    { path: '/scenes', lastmod: safeDay(staticLastmod['/scenes']) },
    { path: '/compare', lastmod: safeDay(staticLastmod['/compare']) },
  ];

  for (const scene of scenes) {
    pages.push({ path: `/scenes/${scene.slug}`, lastmod: safeDay(staticLastmod['/scenes']) });
  }

  for (const group of compareGroups) {
    const members = items.filter((entry) => entry.data.decision_group === group.slug);
    pages.push({
      path: `/compare/${group.slug}`,
      lastmod: members.length ? safeDay(latestOf(members.map((entry) => entry.data.last_reviewed_at ?? entry.data.updated_at))) : safeDay(staticLastmod['/compare']),
    });
  }

  for (const key of Object.keys(categoryLabels)) {
    const inCategory = items.filter((entry) => entry.data.category === key);
    pages.push({
      path: `/items/c/${key}`,
      lastmod: inCategory.length ? safeDay(latestOf(inCategory.map((entry) => entry.data.last_reviewed_at ?? entry.data.updated_at))) : safeDay(latestItem),
    });
  }

  for (const entry of items) {
    pages.push({
      path: `/items/${entry.id}`,
      // 真实复评日：每件不同，避免全站同一个 buildDate
      lastmod: safeDay(entry.data.last_reviewed_at ?? entry.data.updated_at),
    });
  }

  const seen = new Set<string>();
  // 输出统一带尾斜杠：Cloudflare Pages 会把无斜杠的目录页 308 到 `/xxx/`，
  // sitemap 里若写无斜杠地址，每条都会落在一次跳转上。
  const fullUrl = (path: string) => `${baseUrl}${path === '/' ? '/' : path.replace(/\/+$/, '') + '/'}`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((page) => (seen.has(page.path) ? false : seen.add(page.path)))
  .map((page) => `  <url><loc>${fullUrl(page.path)}</loc><lastmod>${page.lastmod}</lastmod></url>`)
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
