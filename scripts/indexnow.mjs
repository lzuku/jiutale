#!/usr/bin/env node
// IndexNow 批量提交（Bing / Yandex 共用）。只读本地构建产物，不参与 deploy.ps1 默认流程。
//
// 用法：
//   node scripts/indexnow.mjs                 # 读取 dist/sitemap.xml 并提交
//   node scripts/indexnow.mjs --dry-run       # 只打印将要提交的 URL
//   node scripts/indexnow.mjs --sitemap https://jiutale.net/sitemap.xml
//   node scripts/indexnow.mjs --base https://jiutale.net --key <key>
//
// 前置条件：public/<key>.txt 已随站点部署，且内容就是 key 本身。
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const CHUNK = 10000; // IndexNow 单次上限
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name, fallback = '') => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};

const dryRun = flag('--dry-run');
const skipVerify = flag('--no-verify');
const base = value('--base', 'https://jiutale.net').replace(/\/+$/, '');
const sitemapArg = value('--sitemap', path.join('dist', 'sitemap.xml'));

async function loadKey() {
  const explicit = value('--key', '');
  if (explicit) return explicit.trim();
  const dir = 'public';
  const files = await readdir(dir);
  const candidates = files.filter((f) => /^[A-Za-z0-9-]{8,128}\.txt$/.test(f));
  const keys = [];
  for (const file of candidates) {
    const content = (await readFile(path.join(dir, file), 'utf8')).trim();
    if (content && content === file.replace(/\.txt$/, '')) keys.push(content);
  }
  if (keys.length !== 1) {
    throw new Error(
      keys.length === 0
        ? '在 public/ 下没找到「文件名 = 内容」的 IndexNow key 文件（例如 public/<key>.txt）'
        : `public/ 下有多个候选 key：${keys.join(', ')}，请用 --key 指定`,
    );
  }
  return keys[0];
}

async function loadSitemap() {
  if (/^https?:\/\//.test(sitemapArg)) {
    const res = await fetch(sitemapArg);
    if (!res.ok) throw new Error(`拉取 sitemap 失败：HTTP ${res.status}`);
    return res.text();
  }
  if (!existsSync(sitemapArg)) {
    throw new Error(`找不到 ${sitemapArg}，先跑一次构建（astro build）再提交`);
  }
  return readFile(sitemapArg, 'utf8');
}

function parseUrls(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}

async function verifyKey(key) {
  const keyLocation = `${base}/${key}.txt`;
  const res = await fetch(keyLocation, { cache: 'no-store' });
  if (!res.ok) throw new Error(`key 文件不可访问：${keyLocation} → HTTP ${res.status}`);
  const text = (await res.text()).trim();
  if (text !== key) throw new Error(`key 文件内容不匹配：${keyLocation} 内容不是 ${key}`);
  return keyLocation;
}

async function submit(host, key, keyLocation, urlList) {
  const payload = { host, key, keyLocation, urlList };
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const body = (await res.text()).slice(0, 300);
  return { ok: res.ok, status: res.status, body };
}

async function main() {
  const key = await loadKey();
  const xml = await loadSitemap();
  const urls = [...new Set(parseUrls(xml))];
  if (urls.length === 0) throw new Error('sitemap 里没有解析到任何 <loc> URL');

  console.log(`IndexNow key：${key}`);
  console.log(`sitemap：${sitemapArg}，共 ${urls.length} 个 URL`);

  if (dryRun) {
    console.log('[dry-run] 不会发起提交。前 10 条：');
    urls.slice(0, 10).forEach((u) => console.log('  ' + u));
    return;
  }

  const keyLocation = skipVerify ? `${base}/${key}.txt` : await verifyKey(key);
  console.log(`key 位置：${keyLocation}`);

  const host = new URL(base).host;
  let success = 0;
  let failed = 0;
  for (let i = 0; i < urls.length; i += CHUNK) {
    const part = urls.slice(i, i + CHUNK);
    const r = await submit(host, key, keyLocation, part);
    if (r.ok) {
      success += part.length;
      console.log(`  第 ${i / CHUNK + 1} 批：${part.length} 条 → HTTP ${r.status} 成功`);
    } else {
      failed += part.length;
      console.log(`  第 ${i / CHUNK + 1} 批：${part.length} 条 → HTTP ${r.status} 失败：${r.body || '无响应体'}`);
    }
  }
  console.log(`完成：成功 ${success} 条，失败 ${failed} 条`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(`[indexnow] ${err.message}`);
  process.exitCode = 1;
});
