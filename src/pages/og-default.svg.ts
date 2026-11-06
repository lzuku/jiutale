import type { APIRoute } from 'astro';
import { siteConfig } from '../config';

/**
 * 默认分享图：纯内联 SVG（1200×630），无位图、无外部字体。
 * 说明：主流社交平台（微信/X/微博/Facebook）对 SVG 的 og:image 支持并不一致，
 * 部分平台会忽略 SVG 或只显示纯文本卡片；这里按需求保留 SVG，不改为 PNG。
 */
export const GET: APIRoute = () => {
  const host = siteConfig.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#1a1a1a"/>
  <rect x="0" y="0" width="1200" height="8" fill="#e8c800"/>
  <text x="80" y="150" fill="#e8c800" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="30" letter-spacing="8">JIU TA LE</text>
  <text x="80" y="300" fill="#ffffff" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="96" font-weight="700" letter-spacing="6">就它了</text>
  <text x="80" y="400" fill="#d8d8d8" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="52" letter-spacing="4">每类只留一个结论</text>
  <line x1="80" y1="470" x2="720" y2="470" stroke="#595959" stroke-width="1"/>
  <text x="80" y="540" fill="#8a8a8a" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="30">${host}</text>
  <text x="80" y="586" fill="#8a8a8a" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="22">收录条目按公开证据与观察点展示</text>
  <g transform="translate(1020 120)">
    <rect width="90" height="90" rx="16" fill="#383838"/>
    <path d="M20 47l16 16 36-40" stroke="#e8c800" stroke-width="12" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
};
