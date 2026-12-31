// Only HTML routes pass through this Worker. Assets use Cloudflare's static handler.
export function locale(country) {
  if (!country || country === 'XX' || country === 'T1') return 'auto';
  return { CN: 'zh', MO: 'zh', HK: 'zh', TW: 'zh', JP: 'ja', KR: 'ko' }[country] || 'en';
}
export default {
  async fetch(request, env) {
    const page = await env.ASSETS.fetch(request);
    if (page.status !== 200 || !page.headers.get('content-type')?.includes('text/html')) return page;
    const region = locale(request.cf?.country);
    const headers = new Headers(page.headers);
    headers.set('Cache-Control', 'private, max-age=0, must-revalidate');
    headers.delete('etag');
    headers.delete('content-length');
    if (new URL(request.url).pathname !== '/') headers.set('X-Robots-Tag', 'noindex, follow, nosnippet');
    const response = new Response(page.body, { headers, status: page.status });
    if (request.method === 'HEAD') return response;
    return new HTMLRewriter()
      .on('html', {
        element(el) {
          el.setAttribute('data-region', region);
        },
      })
      .transform(response);
  },
};
