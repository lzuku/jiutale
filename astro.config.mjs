import { defineConfig } from 'astro/config';
import { siteConfig } from './src/config';

export default defineConfig({
  site: siteConfig.url,
  output: 'static',
  vite: {
    build: {
      // 站内脚本抽成共享文件，避免每个页面重复内联同一段投票/交互逻辑
      assetsInlineLimit: 0,
    },
    // 本地 dev / preview 把相对路径 /api 转发到投票服务；线上由 CDN 反向代理，构建产物仍是相对路径
    server: { proxy: { '/api': 'http://127.0.0.1:4322' } },
    preview: { proxy: { '/api': 'http://127.0.0.1:4322' } },
  },
});
