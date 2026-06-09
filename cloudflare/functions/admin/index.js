export async function onRequestGet({ request, env }) {
  // Взима admin.html от статичните assets (копиран там от prepare.js)
  const assetUrl = new URL(request.url);
  assetUrl.pathname = '/admin.html';
  const assetResponse = await env.ASSETS.fetch(new Request(assetUrl.toString(), { headers: request.headers }));

  return new Response(assetResponse.body, {
    status:  assetResponse.status,
    headers: assetResponse.headers,
  });
}
