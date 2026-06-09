export async function onRequestGet({ params, env }) {
  const object = await env.R2.get(params.filename);
  if (!object) return new Response('Not found', { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('Cache-Control', 'public, max-age=86400');
  headers.set('ETag', object.httpEtag);

  return new Response(object.body, { headers });
}
