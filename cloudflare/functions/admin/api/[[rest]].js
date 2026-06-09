import { checkAuth } from '../../_lib/auth.js';

const VALID_STATUSES   = ['new', 'read', 'done', 'cancelled'];
const ALLOWED_SETTINGS = [
  'facebook_url', 'instagram_url', 'privacy_policy', 'cookie_policy',
  'about_title', 'about_body', 'hero_image_url', 'about_image_url',
  'experience_years', 'contact_phone', 'contact_address',
  'contact_hours', 'contact_hours_note', 'reviews_score', 'reviews_count',
];

export async function onRequest(context) {
  const { request, env, params } = context;

  if (!checkAuth(request, env))
    return Response.json({ error: 'Невалидни данни за вход.' }, { status: 401 });

  const path   = '/' + (params.rest || []).join('/');
  const method = request.method;
  const url    = new URL(request.url);

  let body = {};
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    try { body = await request.json(); } catch { body = {}; }
  }

  try {
    // ── Stats ──────────────────────────────────────────────────────────────
    if (path === '/stats' && method === 'GET') {
      const totalAppts  = (await env.DB.prepare('SELECT COUNT(*) AS c FROM appointments').first()).c;
      const newAppts    = (await env.DB.prepare("SELECT COUNT(*) AS c FROM appointments WHERE status = 'new'").first()).c;
      const subscribers = (await env.DB.prepare('SELECT COUNT(*) AS c FROM newsletter WHERE active = 1').first()).c;
      return Response.json({ totalAppointments: totalAppts, newAppointments: newAppts, activeSubscribers: subscribers });
    }

    // ── Appointments ───────────────────────────────────────────────────────
    if (path === '/appointments' && method === 'GET') {
      const status      = url.searchParams.get('status');
      const page        = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
      const limit       = 25;
      const offset      = (page - 1) * limit;
      const validStatus = status && VALID_STATUSES.includes(status) ? status : null;

      let appointments, total;
      if (validStatus) {
        appointments = (await env.DB.prepare('SELECT * FROM appointments WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?').bind(validStatus, limit, offset).all()).results;
        total        = (await env.DB.prepare('SELECT COUNT(*) AS c FROM appointments WHERE status = ?').bind(validStatus).first()).c;
      } else {
        appointments = (await env.DB.prepare('SELECT * FROM appointments ORDER BY created_at DESC LIMIT ? OFFSET ?').bind(limit, offset).all()).results;
        total        = (await env.DB.prepare('SELECT COUNT(*) AS c FROM appointments').first()).c;
      }
      return Response.json({ appointments, total, page, limit });
    }

    const apptStatusMatch = path.match(/^\/appointments\/(\d+)\/status$/);
    if (apptStatusMatch && method === 'PUT') {
      const { status } = body;
      if (!VALID_STATUSES.includes(status))
        return Response.json({ error: 'Невалиден статус.' }, { status: 400 });
      const r = await env.DB.prepare('UPDATE appointments SET status = ? WHERE id = ?').bind(status, parseInt(apptStatusMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    const apptMatch = path.match(/^\/appointments\/(\d+)$/);
    if (apptMatch && method === 'DELETE') {
      const r = await env.DB.prepare('DELETE FROM appointments WHERE id = ?').bind(parseInt(apptMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    // ── Newsletter ─────────────────────────────────────────────────────────
    if (path === '/newsletter' && method === 'GET') {
      const activeParam = url.searchParams.get('active');
      let results;
      if (activeParam !== null) {
        results = (await env.DB.prepare('SELECT * FROM newsletter WHERE active = ? ORDER BY created_at DESC').bind(activeParam === 'true' ? 1 : 0).all()).results;
      } else {
        results = (await env.DB.prepare('SELECT * FROM newsletter ORDER BY created_at DESC').all()).results;
      }
      return Response.json({ subscribers: results });
    }

    const newsletterMatch = path.match(/^\/newsletter\/(\d+)$/);
    if (newsletterMatch && method === 'DELETE') {
      const r = await env.DB.prepare('UPDATE newsletter SET active = 0 WHERE id = ?').bind(parseInt(newsletterMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    // ── Settings ───────────────────────────────────────────────────────────
    if (path === '/settings' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
      const out = {};
      results.forEach(r => { out[r.key] = r.value; });
      return Response.json(out);
    }

    if (path === '/settings' && method === 'PUT') {
      for (const key of ALLOWED_SETTINGS) {
        if (typeof body[key] === 'string') {
          await env.DB.prepare('UPDATE settings SET value = ? WHERE key = ?').bind(body[key], key).run();
        }
      }
      return Response.json({ success: true });
    }

    // ── FAQ ────────────────────────────────────────────────────────────────
    if (path === '/faq' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM faq ORDER BY sort_order ASC, id ASC').all();
      return Response.json({ items: results });
    }

    if (path === '/faq' && method === 'POST') {
      const { question, answer, sort_order = 0 } = body;
      if (!question?.trim() || !answer?.trim())
        return Response.json({ error: 'Въпросът и отговорът са задължителни.' }, { status: 400 });
      const r = await env.DB.prepare('INSERT INTO faq (question, answer, sort_order) VALUES (?, ?, ?)').bind(question.trim(), answer.trim(), parseInt(sort_order) || 0).run();
      return Response.json({ id: r.meta.last_row_id, success: true }, { status: 201 });
    }

    const faqMatch = path.match(/^\/faq\/(\d+)$/);
    if (faqMatch && method === 'PUT') {
      const id = parseInt(faqMatch[1]);
      if (!await env.DB.prepare('SELECT id FROM faq WHERE id = ?').bind(id).first())
        return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      const { question, answer, sort_order } = body;
      if (question   !== undefined) await env.DB.prepare('UPDATE faq SET question   = ? WHERE id = ?').bind(question.trim(), id).run();
      if (answer     !== undefined) await env.DB.prepare('UPDATE faq SET answer     = ? WHERE id = ?').bind(answer.trim(), id).run();
      if (sort_order !== undefined) await env.DB.prepare('UPDATE faq SET sort_order = ? WHERE id = ?').bind(parseInt(sort_order) || 0, id).run();
      return Response.json({ success: true });
    }

    if (faqMatch && method === 'DELETE') {
      const r = await env.DB.prepare('DELETE FROM faq WHERE id = ?').bind(parseInt(faqMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    // ── Features ───────────────────────────────────────────────────────────
    if (path === '/features' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM features ORDER BY sort_order ASC, id ASC').all();
      return Response.json({ items: results });
    }

    if (path === '/features' && method === 'POST') {
      const { icon = '⭐', title, body: bodyText, sort_order = 0 } = body;
      if (!title?.trim() || !bodyText?.trim())
        return Response.json({ error: 'Заглавието и текстът са задължителни.' }, { status: 400 });
      const r = await env.DB.prepare('INSERT INTO features (icon, title, body, sort_order) VALUES (?, ?, ?, ?)').bind(icon.trim() || '⭐', title.trim(), bodyText.trim(), parseInt(sort_order) || 0).run();
      return Response.json({ id: r.meta.last_row_id, success: true }, { status: 201 });
    }

    const featureMatch = path.match(/^\/features\/(\d+)$/);
    if (featureMatch && method === 'PUT') {
      const id = parseInt(featureMatch[1]);
      if (!await env.DB.prepare('SELECT id FROM features WHERE id = ?').bind(id).first())
        return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      const { icon, title, body: bodyText, sort_order } = body;
      if (icon       !== undefined) await env.DB.prepare('UPDATE features SET icon       = ? WHERE id = ?').bind(icon.trim() || '⭐', id).run();
      if (title      !== undefined) await env.DB.prepare('UPDATE features SET title      = ? WHERE id = ?').bind(title.trim(), id).run();
      if (bodyText   !== undefined) await env.DB.prepare('UPDATE features SET body       = ? WHERE id = ?').bind(bodyText.trim(), id).run();
      if (sort_order !== undefined) await env.DB.prepare('UPDATE features SET sort_order = ? WHERE id = ?').bind(parseInt(sort_order) || 0, id).run();
      return Response.json({ success: true });
    }

    if (featureMatch && method === 'DELETE') {
      const r = await env.DB.prepare('DELETE FROM features WHERE id = ?').bind(parseInt(featureMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    // ── Services ───────────────────────────────────────────────────────────
    if (path === '/services' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
      return Response.json({ items: results });
    }

    if (path === '/services' && method === 'POST') {
      const { icon = '🦷', title, body: bodyText, sort_order = 0 } = body;
      if (!title?.trim() || !bodyText?.trim())
        return Response.json({ error: 'Заглавието и описанието са задължителни.' }, { status: 400 });
      const r = await env.DB.prepare('INSERT INTO services (icon, title, body, sort_order) VALUES (?, ?, ?, ?)').bind(icon.trim() || '🦷', title.trim(), bodyText.trim(), parseInt(sort_order) || 0).run();
      return Response.json({ id: r.meta.last_row_id, success: true }, { status: 201 });
    }

    const serviceMatch = path.match(/^\/services\/(\d+)$/);
    if (serviceMatch && method === 'PUT') {
      const id = parseInt(serviceMatch[1]);
      if (!await env.DB.prepare('SELECT id FROM services WHERE id = ?').bind(id).first())
        return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      const { icon, title, body: bodyText, sort_order } = body;
      if (icon       !== undefined) await env.DB.prepare('UPDATE services SET icon       = ? WHERE id = ?').bind(icon.trim() || '🦷', id).run();
      if (title      !== undefined) await env.DB.prepare('UPDATE services SET title      = ? WHERE id = ?').bind(title.trim(), id).run();
      if (bodyText   !== undefined) await env.DB.prepare('UPDATE services SET body       = ? WHERE id = ?').bind(bodyText.trim(), id).run();
      if (sort_order !== undefined) await env.DB.prepare('UPDATE services SET sort_order = ? WHERE id = ?').bind(parseInt(sort_order) || 0, id).run();
      return Response.json({ success: true });
    }

    if (serviceMatch && method === 'DELETE') {
      const r = await env.DB.prepare('DELETE FROM services WHERE id = ?').bind(parseInt(serviceMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    // ── Reviews ────────────────────────────────────────────────────────────
    if (path === '/reviews' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM reviews ORDER BY sort_order ASC, id ASC').all();
      return Response.json({ items: results });
    }

    if (path === '/reviews' && method === 'POST') {
      const { stars = 5, author, body: bodyText, date_label = '', date_iso = '', sort_order = 0 } = body;
      if (!author?.trim() || !bodyText?.trim())
        return Response.json({ error: 'Авторът и текстът са задължителни.' }, { status: 400 });
      const r = await env.DB.prepare(
        'INSERT INTO reviews (stars, author, body, date_label, date_iso, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(Math.min(5, Math.max(1, parseInt(stars) || 5)), author.trim(), bodyText.trim(), date_label.trim(), date_iso.trim(), parseInt(sort_order) || 0).run();
      return Response.json({ id: r.meta.last_row_id, success: true }, { status: 201 });
    }

    const reviewMatch = path.match(/^\/reviews\/(\d+)$/);
    if (reviewMatch && method === 'PUT') {
      const id = parseInt(reviewMatch[1]);
      if (!await env.DB.prepare('SELECT id FROM reviews WHERE id = ?').bind(id).first())
        return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      const { stars, author, body: bodyText, date_label, date_iso, sort_order } = body;
      if (stars      !== undefined) await env.DB.prepare('UPDATE reviews SET stars      = ? WHERE id = ?').bind(Math.min(5, Math.max(1, parseInt(stars) || 5)), id).run();
      if (author     !== undefined) await env.DB.prepare('UPDATE reviews SET author     = ? WHERE id = ?').bind(author.trim(), id).run();
      if (bodyText   !== undefined) await env.DB.prepare('UPDATE reviews SET body       = ? WHERE id = ?').bind(bodyText.trim(), id).run();
      if (date_label !== undefined) await env.DB.prepare('UPDATE reviews SET date_label = ? WHERE id = ?').bind(date_label.trim(), id).run();
      if (date_iso   !== undefined) await env.DB.prepare('UPDATE reviews SET date_iso   = ? WHERE id = ?').bind(date_iso.trim(), id).run();
      if (sort_order !== undefined) await env.DB.prepare('UPDATE reviews SET sort_order = ? WHERE id = ?').bind(parseInt(sort_order) || 0, id).run();
      return Response.json({ success: true });
    }

    if (reviewMatch && method === 'DELETE') {
      const r = await env.DB.prepare('DELETE FROM reviews WHERE id = ?').bind(parseInt(reviewMatch[1])).run();
      if (r.meta.changes === 0) return Response.json({ error: 'Записът не е намерен.' }, { status: 404 });
      return Response.json({ success: true });
    }

    return Response.json({ error: 'Маршрутът не е намерен.' }, { status: 404 });

  } catch (err) {
    console.error('Admin API error:', err);
    return Response.json({ error: 'Вътрешна грешка на сървъра.' }, { status: 500 });
  }
}
