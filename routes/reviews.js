'use strict';
const express = require('express');
const router  = express.Router();
const db      = require('../database/db');

router.get('/', (req, res) => {
  const items = db.prepare(
    'SELECT id, stars, author, body, date_label, date_iso FROM reviews ORDER BY sort_order ASC, id ASC'
  ).all();
  res.json({ items });
});

module.exports = router;
