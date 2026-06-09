const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Невалидни данни.' }, { status: 400 }); }

  const { email, name } = body;

  if (!email || !EMAIL_RE.test(String(email).trim()))
    return Response.json({ error: 'Моля, въведете валиден имейл адрес.' }, { status: 400 });

  const cleanEmail = String(email).trim().toLowerCase().slice(0, 300);
  const cleanName  = name ? String(name).trim().slice(0, 200) : null;

  const existing = await env.DB
    .prepare('SELECT id, active FROM newsletter WHERE email = ?')
    .bind(cleanEmail)
    .first();

  if (existing) {
    if (existing.active)
      return Response.json({ success: true, message: 'Вече сте абониран/а за нашия бюлетин.' });

    await env.DB
      .prepare('UPDATE newsletter SET active = 1, name = COALESCE(?, name) WHERE id = ?')
      .bind(cleanName, existing.id)
      .run();
    return Response.json({ success: true, message: 'Абонаментът ви е активиран отново. Благодарим!' });
  }

  await env.DB
    .prepare('INSERT INTO newsletter (email, name) VALUES (?, ?)')
    .bind(cleanEmail, cleanName)
    .run();
  return Response.json({ success: true, message: 'Успешно се абонирахте! Ще получавате нашия бюлетин скоро.' });
}
