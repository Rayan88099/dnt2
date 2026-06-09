'use strict';
const express = require('express');
const router  = express.Router();
const db      = require('../database/db');
const { sendAppointmentEmail } = require('../email');

router.post('/', (req, res) => {
  // Honeypot: bots fill this hidden field; humans leave it empty
  if (req.body.website) return res.json({ success: true });

  const { name, phone, email, service, message } = req.body;

  if (!name || String(name).trim().length < 2)
    return res.status(400).json({ error: 'Моля, въведете вашето ime (минимум 2 знака).' });

  if (!phone || !/^[0-9\s\+\-\(\)]{7,20}$/.test(String(phone).trim()))
    return res.status(400).json({ error: 'Моля, въведете валиден телефонен номер.' });

  if (!message || String(message).trim().length < 5)
    return res.status(400).json({ error: 'Моля, въведете съобщение (минимум 5 знака).' });

  const cleanName    = String(name).trim().slice(0, 200);
  const cleanPhone   = String(phone).trim().slice(0, 50);
  const cleanEmail   = email   ? String(email).trim().slice(0, 300)   : null;
  const cleanService = service ? String(service).trim().slice(0, 200) : null;
  const cleanMsg     = String(message).trim().slice(0, 2000);

  const result = db.prepare(
    'INSERT INTO appointments (name, phone, email, service, message) VALUES (?, ?, ?, ?, ?)'
  ).run(cleanName, cleanPhone, cleanEmail, cleanService, cleanMsg);

  sendAppointmentEmail({
    name: cleanName, phone: cleanPhone,
    email: cleanEmail, service: cleanService, message: cleanMsg,
  }).catch(err => console.error('[email]', err.message));

  res.json({ success: true, id: result.lastInsertRowid });
});

module.exports = router;
