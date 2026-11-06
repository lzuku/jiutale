import type { APIRoute } from 'astro';
import { siteConfig } from '../config';
import { categoryLabels, getItems } from '../lib/items';

export const GET: APIRoute = async () => {
  const items = await getItems();
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const now = new Date();
  const pubDate = now.toUTCString();

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const entries = [
    ...items.map((entry) => ({
      title: `${entry.data.brand} · ${entry.data.name}`,
      link: `${baseUrl}/items/${entry.id}`,
      description: entry.data.editor_pick
        ? `${categoryLabels[entry.data.category]}${entry.data.editor_pick.tier === 'primary' ? '本月首选' : '编辑备选'}（品类第 ${entry.data.editor_pick.category_rank}），编辑打分 ${entry.data.editor_pick.score}/100；${entry.data.editor_pick.reasons[0]}`
        : `${categoryLabels[entry.data.category]}已收录商品：${entry.data.suitable_for}`,
    })),
    {
      title: '编辑推荐榜（全部品类）',
      link: `${baseUrl}/rankings`,
      description: '每个品类的本月首选与备选、打分拆解与慎入点，按更新时间排列。',
    },
    ...Object.entries(categoryLabels).map(([key, label]) => ({
      title: `${label} · 品类收录`,
      link: `${baseUrl}/items/c/${key}`,
      description: `${label}品类的全部收录条目、本月首选与相近对比。`,
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(siteConfig.name)}</title>
    <link>${baseUrl}/</link>
    <description>${esc(siteConfig.description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${pubDate}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
${entries
  .map(
    (e) => `    <item>
      <title>${esc(e.title)}</title>
      <link>${e.link}</link>
      <guid isPermaLink="true">${e.link}</guid>
      <pubDate>${pubDate}</pubDate>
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
