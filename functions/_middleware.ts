// Cloudflare Pages Function 中间件：拦截找配置文件与后台入口的扫描请求。
// 只匹配明确的敏感路径，正常页面、接口、静态资源与搜索引擎文件一律放行。
const BLOCKED: RegExp[] = [
  /\.env(?:\.|$)/i,
  /^\/\.git(?:\/|$)/i,
  /phpinfo/i,
  /^\/wp-(?:admin|login)(?:\/|$)/i,
  /^\/laravel(?:\/|$)/i,
  /\.bak$/i,
  /\.s3cfg/i,
];

export async function onRequest(context: { request: Request; next: () => Promise<Response> }) {
  const { pathname } = new URL(context.request.url);
  if (BLOCKED.some((pattern) => pattern.test(pathname))) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-robots-tag': 'noindex',
      },
    });
  }
  return context.next();
}
