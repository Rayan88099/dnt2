const KEYS = [
  'facebook_url', 'instagram_url', 'about_title', 'about_body',
  'hero_image_url', 'about_image_url', 'cookie_policy',
  'experience_years', 'contact_phone', 'contact_address',
  'contact_hours', 'contact_hours_note', 'reviews_score', 'reviews_count',
];

export async function onRequestGet({ env }) {
  const placeholders = KEYS.map(() => '?').join(',');
  const { results } = await env.DB
    .prepare(`SELECT key, value FROM settings WHERE key IN (${placeholders})`)
    .bind(...KEYS)
    .all();

  const out = {};
  results.forEach(r => { out[r.key] = r.value; });
  return Response.json(out);
}
