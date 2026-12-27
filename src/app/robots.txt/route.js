const BASE_URL = 'https://vagclub21.ru';

export function GET() {
  const isProduction = process.env.START_MODE === 'production';

  const body = isProduction
    ? [
        'User-Agent: *',
        'Allow: /',
        'Disallow: /private/',
        'Disallow: /profile',
        'Disallow: /login',
        'Disallow: /register',
        'Disallow: /reset-password',
        'Disallow: /admin',
        'Disallow: /meet/preview',
        'Disallow: /api/',
        'Disallow: /*?*section=*',
        'Disallow: /*?*auth=*',
        'Disallow: /*?*number=*',
        'Disallow: /*?*search=*',
        'Disallow: /*?*preview=*',
        'Disallow: /*?*categories=*',
        'Disallow: /*?*category=*',
        '',
        'Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term&yclid&gclid&fbclid&etext&from /',
        `Host: ${BASE_URL}`,
        `Sitemap: ${BASE_URL}/sitemap.xml`,
        '',
      ].join('\n')
    : [
        'User-Agent: *',
        'Disallow: /',
        '',
      ].join('\n');

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
