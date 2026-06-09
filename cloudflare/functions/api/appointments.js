import { sendAppointmentEmail } from '../_lib/email.js';

const PHONE_RE = /^[0-9\s+\-()]{7,20}$/;

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: 'Невалидни данни.' }, { status: 400 }); }

  // Honeypot — ботовете попълват това поле; хората го оставят празно
  if (body.website) return Response.json({ success: true });

  const { name, phone, email, service, message } = body;

  if (!name || String(name).trim().length < 2)
    return Response.json({ error: 'Моля, въведете вашето ime (минимум 2 знака).' }, { status: 400 });

  if (!phone || !PHONE_RE.test(String(phone).trim()))
    return Response.json({ error: 'Моля, въведете валиден телефонен номер.' }, { status: 400 });

  if (!message || String(message).trim().length < 5)
    return Response.json({ error: 'Моля, въведете съобщение (минимум 5 знака).' }, { status: 400 });

  const cleanName    = String(name).trim().slice(0, 200);
  const cleanPhone   = String(phone).trim().slice(0, 50);
  const cleanEmail   = email   ? String(email).trim().slice(0, 300)   : null;
  const cleanService = service ? String(service).trim().slice(0, 200) : null;
  const cleanMsg     = String(message).trim().slice(0, 2000);

  const result = await env.DB
    .prepare('INSERT INTO appointments (name, phone, email, service, message) VALUES (?, ?, ?, ?, ?)')
    .bind(cleanName, cleanPhone, cleanEmail, cleanService, cleanMsg)
    .run();

  context.waitUntil(
    sendAppointmentEmail(env, { name: cleanName, phone: cleanPhone, email: cleanEmail, service: cleanService, message: cleanMsg })
      .catch(err => console.error('[email]', err.message))
  );

  return Response.json({ success: true, id: result.meta.last_row_id });
}
