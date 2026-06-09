'use strict';
const express = require('express');
const router  = express.Router();
const path    = require('path');
const fs      = require('fs');
const db      = require('../database/db');
const auth    = require('../middleware/auth');
const multer  = require('multer');

const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${req.params.type}-${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    /^image\/(jpeg|png|webp|gif)/.test(file.mimetype) ? cb(null, true) : cb(new Error('Само изображения.'));
  },
});

const VALID_STATUSES = ['new', 'read', 'done', 'cancelled'];

// Serve admin panel HTML — no auth needed (login form is embedded in the page)
router.get('/', (req, res) => {
  // Admin panel uses inline <script>; allow it with a specific override for this page only
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: blob: https:; frame-src 'none'; connect-src 'self'; font-src 'self'; " +
    "object-src 'none'; base-uri 'self'; frame-ancestors 'none';");
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.sendFile(path.join(__dirname, '..', 'views', 'admin.html'));
});

// All /admin/api/* routes require Basic Auth
router.use('/api', auth);

// GET /admin/api/stats
router.get('/api/stats', (req, res) => {
  const totalAppts   = db.prepare('SELECT COUNT(*) AS c FROM appointments').get().c;
  const newAppts     = db.prepare("SELECT COUNT(*) AS c FROM appointments WHERE status = 'new'").get().c;
  const subscribers  = db.prepare('SELECT COUNT(*) AS c FROM newsletter WHERE active = 1').get().c;
  res.json({ totalAppointments: totalAppts, newAppointments: newAppts, activeSubscribers: subscribers });
});

// GET /admin/api/appointments?status=new&page=1
router.get('/api/appointments', (req, res) => {
  const { status, page = 1 } = req.query;
  const limit  = 25;
  const offset = (Math.max(1, parseInt(page)) - 1) * limit;

  const where  = status && VALID_STATUSES.includes(status) ? 'WHERE status = ?' : '';
  const params = status && VALID_STATUSES.includes(status) ? [status] : [];

  const appointments = db.prepare(
    `SELECT * FROM appointments ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, limit, offset);

  const total = db.prepare(`SELECT COUNT(*) AS c FROM appointments ${where}`).get(...params).c;

  res.json({ appointments, total, page: parseInt(page), limit });
});

// PUT /admin/api/appointments/:id/status
router.put('/api/appointments/:id/status', (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status))
    return res.status(400).json({ error: 'Невалиден статус.' });

  const r = db.prepare('UPDATE appointments SET status = ? WHERE id = ?')
    .run(status, parseInt(req.params.id));

  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// DELETE /admin/api/appointments/:id
router.delete('/api/appointments/:id', (req, res) => {
  const r = db.prepare('DELETE FROM appointments WHERE id = ?').run(parseInt(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// GET /admin/api/newsletter?active=true
router.get('/api/newsletter', (req, res) => {
  const { active } = req.query;
  const where  = active !== undefined ? 'WHERE active = ?' : '';
  const params = active !== undefined ? [active === 'true' ? 1 : 0] : [];

  const subscribers = db.prepare(
    `SELECT * FROM newsletter ${where} ORDER BY created_at DESC`
  ).all(...params);

  res.json({ subscribers });
});

// DELETE /admin/api/newsletter/:id  (soft-delete — sets active=0)
router.delete('/api/newsletter/:id', (req, res) => {
  const r = db.prepare('UPDATE newsletter SET active = 0 WHERE id = ?')
    .run(parseInt(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// GET /admin/api/settings
router.get('/api/settings', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const out  = {};
  rows.forEach(r => { out[r.key] = r.value; });
  res.json(out);
});

// GET /admin/api/faq
router.get('/api/faq', (req, res) => {
  const items = db.prepare('SELECT * FROM faq ORDER BY sort_order ASC, id ASC').all();
  res.json({ items });
});

// POST /admin/api/faq
router.post('/api/faq', (req, res) => {
  const { question, answer, sort_order = 0 } = req.body;
  if (!question?.trim() || !answer?.trim())
    return res.status(400).json({ error: 'Въпросът и отговорът са задължителни.' });
  const r = db.prepare('INSERT INTO faq (question, answer, sort_order) VALUES (?, ?, ?)').run(
    question.trim(), answer.trim(), parseInt(sort_order) || 0
  );
  res.status(201).json({ id: r.lastInsertRowid, success: true });
});

// PUT /admin/api/faq/:id
router.put('/api/faq/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!db.prepare('SELECT id FROM faq WHERE id = ?').get(id))
    return res.status(404).json({ error: 'Записът не е намерен.' });
  const { question, answer, sort_order } = req.body;
  if (question    !== undefined) db.prepare('UPDATE faq SET question   = ? WHERE id = ?').run(question.trim(), id);
  if (answer      !== undefined) db.prepare('UPDATE faq SET answer     = ? WHERE id = ?').run(answer.trim(), id);
  if (sort_order  !== undefined) db.prepare('UPDATE faq SET sort_order = ? WHERE id = ?').run(parseInt(sort_order) || 0, id);
  res.json({ success: true });
});

// DELETE /admin/api/faq/:id
router.delete('/api/faq/:id', (req, res) => {
  const r = db.prepare('DELETE FROM faq WHERE id = ?').run(parseInt(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// POST /admin/api/upload/:type  (hero | about)
router.post('/api/upload/:type', upload.single('image'), (req, res) => {
  const allowed = ['hero', 'about'];
  if (!allowed.includes(req.params.type)) return res.status(400).json({ error: 'Невалиден тип.' });
  if (!req.file) return res.status(400).json({ error: 'Не е избрано изображение.' });
  const url = `/uploads/${req.file.filename}`;
  const key = req.params.type === 'hero' ? 'hero_image_url' : 'about_image_url';
  db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(url, key);
  res.json({ success: true, url });
});

// GET /admin/api/features
router.get('/api/features', (req, res) => {
  const items = db.prepare('SELECT * FROM features ORDER BY sort_order ASC, id ASC').all();
  res.json({ items });
});

// POST /admin/api/features
router.post('/api/features', (req, res) => {
  const { icon = '⭐', title, body, sort_order = 0 } = req.body;
  if (!title?.trim() || !body?.trim())
    return res.status(400).json({ error: 'Заглавието и текстът са задължителни.' });
  const r = db.prepare('INSERT INTO features (icon, title, body, sort_order) VALUES (?, ?, ?, ?)').run(
    icon.trim() || '⭐', title.trim(), body.trim(), parseInt(sort_order) || 0
  );
  res.status(201).json({ id: r.lastInsertRowid, success: true });
});

// PUT /admin/api/features/:id
router.put('/api/features/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!db.prepare('SELECT id FROM features WHERE id = ?').get(id))
    return res.status(404).json({ error: 'Записът не е намерен.' });
  const { icon, title, body, sort_order } = req.body;
  if (icon       !== undefined) db.prepare('UPDATE features SET icon       = ? WHERE id = ?').run(icon.trim() || '⭐', id);
  if (title      !== undefined) db.prepare('UPDATE features SET title      = ? WHERE id = ?').run(title.trim(), id);
  if (body       !== undefined) db.prepare('UPDATE features SET body       = ? WHERE id = ?').run(body.trim(), id);
  if (sort_order !== undefined) db.prepare('UPDATE features SET sort_order = ? WHERE id = ?').run(parseInt(sort_order) || 0, id);
  res.json({ success: true });
});

// DELETE /admin/api/features/:id
router.delete('/api/features/:id', (req, res) => {
  const r = db.prepare('DELETE FROM features WHERE id = ?').run(parseInt(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// GET /admin/api/services
router.get('/api/services', (req, res) => {
  const items = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all();
  res.json({ items });
});

// POST /admin/api/services
router.post('/api/services', (req, res) => {
  const { icon = '🦷', title, body, sort_order = 0 } = req.body;
  if (!title?.trim() || !body?.trim())
    return res.status(400).json({ error: 'Заглавието и описанието са задължителни.' });
  const r = db.prepare('INSERT INTO services (icon, title, body, sort_order) VALUES (?, ?, ?, ?)').run(
    icon.trim() || '🦷', title.trim(), body.trim(), parseInt(sort_order) || 0
  );
  res.status(201).json({ id: r.lastInsertRowid, success: true });
});

// PUT /admin/api/services/:id
router.put('/api/services/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!db.prepare('SELECT id FROM services WHERE id = ?').get(id))
    return res.status(404).json({ error: 'Записът не е намерен.' });
  const { icon, title, body, sort_order } = req.body;
  if (icon       !== undefined) db.prepare('UPDATE services SET icon       = ? WHERE id = ?').run(icon.trim() || '🦷', id);
  if (title      !== undefined) db.prepare('UPDATE services SET title      = ? WHERE id = ?').run(title.trim(), id);
  if (body       !== undefined) db.prepare('UPDATE services SET body       = ? WHERE id = ?').run(body.trim(), id);
  if (sort_order !== undefined) db.prepare('UPDATE services SET sort_order = ? WHERE id = ?').run(parseInt(sort_order) || 0, id);
  res.json({ success: true });
});

// DELETE /admin/api/services/:id
router.delete('/api/services/:id', (req, res) => {
  const r = db.prepare('DELETE FROM services WHERE id = ?').run(parseInt(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// GET /admin/api/reviews
router.get('/api/reviews', (req, res) => {
  const items = db.prepare('SELECT * FROM reviews ORDER BY sort_order ASC, id ASC').all();
  res.json({ items });
});

// POST /admin/api/reviews
router.post('/api/reviews', (req, res) => {
  const { stars = 5, author, body, date_label = '', date_iso = '', sort_order = 0 } = req.body;
  if (!author?.trim() || !body?.trim())
    return res.status(400).json({ error: 'Авторът и текстът са задължителни.' });
  const r = db.prepare(
    'INSERT INTO reviews (stars, author, body, date_label, date_iso, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(Math.min(5, Math.max(1, parseInt(stars) || 5)), author.trim(), body.trim(),
        date_label.trim(), date_iso.trim(), parseInt(sort_order) || 0);
  res.status(201).json({ id: r.lastInsertRowid, success: true });
});

// PUT /admin/api/reviews/:id
router.put('/api/reviews/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (!db.prepare('SELECT id FROM reviews WHERE id = ?').get(id))
    return res.status(404).json({ error: 'Записът не е намерен.' });
  const { stars, author, body, date_label, date_iso, sort_order } = req.body;
  if (stars      !== undefined) db.prepare('UPDATE reviews SET stars      = ? WHERE id = ?').run(Math.min(5, Math.max(1, parseInt(stars) || 5)), id);
  if (author     !== undefined) db.prepare('UPDATE reviews SET author     = ? WHERE id = ?').run(author.trim(), id);
  if (body       !== undefined) db.prepare('UPDATE reviews SET body       = ? WHERE id = ?').run(body.trim(), id);
  if (date_label !== undefined) db.prepare('UPDATE reviews SET date_label = ? WHERE id = ?').run(date_label.trim(), id);
  if (date_iso   !== undefined) db.prepare('UPDATE reviews SET date_iso   = ? WHERE id = ?').run(date_iso.trim(), id);
  if (sort_order !== undefined) db.prepare('UPDATE reviews SET sort_order = ? WHERE id = ?').run(parseInt(sort_order) || 0, id);
  res.json({ success: true });
});

// DELETE /admin/api/reviews/:id
router.delete('/api/reviews/:id', (req, res) => {
  const r = db.prepare('DELETE FROM reviews WHERE id = ?').run(parseInt(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Записът не е намерен.' });
  res.json({ success: true });
});

// PUT /admin/api/settings
const ALLOWED_SETTINGS = ['facebook_url', 'instagram_url', 'privacy_policy', 'cookie_policy',
                          'about_title', 'about_body', 'hero_image_url', 'about_image_url',
                          'experience_years', 'contact_phone', 'contact_address',
                          'contact_hours', 'contact_hours_note',
                          'reviews_score', 'reviews_count'];

router.put('/api/settings', (req, res) => {
  try {
    const stmt = db.prepare('UPDATE settings SET value = ? WHERE key = ?');
    ALLOWED_SETTINGS.forEach(key => {
      if (typeof req.body[key] === 'string') {
        stmt.run(req.body[key], key);
      }
    });
    res.json({ success: true });
  } catch (err) {
    console.error('Settings update error:', err);
    res.status(500).json({ error: 'Грешка при запазване.' });
  }
});

module.exports = router;
