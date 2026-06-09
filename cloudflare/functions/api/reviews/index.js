export async function onRequestGet({ env }) {
  const { results } = await env.DB
    .prepare('SELECT id, stars, author, body, date_label, date_iso FROM reviews ORDER BY sort_order ASC, id ASC')
    .all();
  return Response.json({ items: results });
}
