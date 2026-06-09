export async function onRequestGet({ env }) {
  const { results } = await env.DB
    .prepare('SELECT id, icon, title, body FROM services ORDER BY sort_order ASC, id ASC')
    .all();
  return Response.json({ items: results });
}
