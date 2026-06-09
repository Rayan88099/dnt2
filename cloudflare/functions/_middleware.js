export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin':  env.ALLOWED_ORIGIN || '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Max-Age':       '86400',
      },
    });
  }

  const response    = await context.next();
  const newHeaders  = new Headers(response.headers);

  newHeaders.set('Access-Control-Allow-Origin', env.ALLOWED_ORIGIN || '*');
  newHeaders.set('X-Content-Type-Options', 'nosniff');
  newHeaders.set('X-Frame-Options', 'DENY');
  newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  newHeaders.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  if (url.pathname.startsWith('/admin')) {
    // Admin panel — разрешава inline scripts/styles за вградения JS панел
    newHeaders.set('Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob: https:; frame-src 'none'; connect-src 'self'; font-src 'self'; " +
      "object-src 'none'; base-uri 'self'; frame-ancestors 'none';");
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow');
  } else {
    newHeaders.set('Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; frame-src https://maps.google.com https://www.google.com; " +
      "connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; " +
      "form-action 'self'; frame-ancestors 'none';");
  }

  return new Response(response.body, {
    status:     response.status,
    statusText: response.statusText,
    headers:    newHeaders,
  });
}
