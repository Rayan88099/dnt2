'use strict';
const express = require('express');
const router  = express.Router();
const db      = require('../database/db');

// GET /api/settings — public; returns site-display keys only
router.get('/', (req, res) => {
  const KEYS = ['facebook_url', 'instagram_url', 'about_title', 'about_body',
                'hero_image_url', 'about_image_url', 'cookie_policy',
                'experience_years', 'contact_phone', 'contact_address',
                'contact_hours', 'contact_hours_note',
                'reviews_score', 'reviews_count'];
  const placeholders = KEYS.map(() => '?').join(',');
  const rows = db.prepare(`SELECT key, value FROM settings WHERE key IN (${placeholders})`).all(...KEYS);
  const out  = {};
  rows.forEach(r => { out[r.key] = r.value; });
  res.json(out);
});

module.exports = router;
