'use strict';
const express = require('express');
const router  = express.Router();
const db      = require('../database/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', (req, res) => {
  const { email, name } = req.body;

  if (!email || !EMAIL_RE.test(String(email).trim()))
    return res.status(400).json({ error: 'Моля, въведете валиден имейл адрес.' });

  const cleanEmail = String(email).trim().toLowerCase().slice(0, 300);
  const cleanName  = name ? String(name).trim().slice(0, 200) : null;

  const existing = db.prepare('SELECT id, active FROM newsletter WHERE email = ?').get(cleanEmail);

  if (existing) {
    if (existing.active)
      return res.json({ success: true, message: 'Вече сте абониран/а за нашия бюлетин.' });

    db.prepare('UPDATE newsletter SET active = 1, name = COALESCE(?, name) WHERE id = ?')
      .run(cleanName, existing.id);
    return res.json({ success: true, message: 'Абонаментът ви е активиран отново. Благодарим!' });
  }

  db.prepare('INSERT INTO newsletter (email, name) VALUES (?, ?)').run(cleanEmail, cleanName);
  res.json({ success: true, message: 'Успешно се абонирахте! Ще получавате нашия бюлетин скоро.' });
});

module.exports = router;
