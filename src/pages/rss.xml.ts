import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import { categoryLabels, getItems, getScoreSplit } from '../lib/items';

export const GET: APIRoute = async () => {
  const items = await getItems();
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const now = new Date();
  // 未来时间会让阅读器把条目顶到最前，统一夹到当前时间
  const clamp = (date: Date) => (date.getTime() > now.getTime() ? now : date);

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // 品类与榜单不是独立内容：取依赖条目里最新的真实更新日，不用构建时间
  const latestByCategory = new Map<string, Date>();
  let latestOverall = new Date(0);
  for (const entry of items) {
    const date = clamp(entry.data.updated_at);
    if (date > latestOverall) latestOverall = date;
    const prev = latestByCategory.get(entry.data.category);
    if (!prev || date > prev) latestByCategory.set(entry.data.category, date);
  }

  const entries = [
    ...items.map((entry) => ({
      title: `${entry.data.brand} · ${entry.data.name}`,
      link: `${baseUrl}/items/${entry.id}/`,
      date: clamp(entry.data.updated_at),
      description: entry.data.editor_pick
        ? (() => { const s = getScoreSplit(entry.data.editor_pick)!; return `${categoryLabels[entry.data.category]}${entry.data.editor_pick.tier === 'primary' ? '暂定首选' : '编辑备选'}（编辑顺位第 ${entry.data.editor_pick.category_rank}，同型横评待补），产品分 ${s.productScore}/${s.productMax}，证据可信度 ${s.evidenceScore}/${s.evidenceMax}；${entry.data.editor_pick.reasons[0]}`; })()
        : `${categoryLabels[entry.data.category]}已收录商品：${entry.data.suitable_for}`,
    })),
    {
      title: '编辑推荐榜（全部品类）',
      link: `${baseUrl}/rankings/`,
      date: latestOverall,
      description: '每个品类的暂定首选与备选、打分拆解与慎入点，按更新时间排列。',
    },
    ...Object.entries(categoryLabels).map(([key, label]) => ({
      title: `${label} · 品类收录`,
      link: `${baseUrl}/items/c/${key}/`,
      date: latestByCategory.get(key) ?? latestOverall,
      description: `${label}品类的全部收录条目、暂定首选与相近对比。`,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const lastBuildDate = entries[0]?.date ?? now;

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(siteConfig.name)}</title>
    <link>${baseUrl}/</link>
    <description>${esc(siteConfig.description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
${entries
  .map(
    (e) => `    <item>
      <title>${esc(e.title)}</title>
      <link>${e.link}</link>
      <guid isPermaLink="true">${e.link}</guid>
      <pubDate>${e.date.toUTCString()}</pubDate>
      <description>${esc(e.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
