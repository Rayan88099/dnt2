'use strict';
require('dotenv').config();

const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const path      = require('path');
const rateLimit = require('express-rate-limit');

const appointmentsRouter = require('./routes/appointments');
const newsletterRouter   = require('./routes/newsletter');
const adminRouter        = require('./routes/admin');
const settingsRouter     = require('./routes/settings');
const faqRouter          = require('./routes/faq');
const featuresRouter     = require('./routes/features');
const servicesRouter     = require('./routes/services');
const reviewsRouter      = require('./routes/reviews');

const app  = express();
const PORT = process.env.PORT || 3000;

// CSP: strict for public site; admin route overrides with 'unsafe-inline' for its own inline scripts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:      ["'self'"],
      scriptSrc:       ["'self'"],
      styleSrc:        ["'self'", "'unsafe-inline'"],
      imgSrc:          ["'self'", "data:", "https:"],
      frameSrc:        ["https://maps.google.com", "https://www.google.com"],
      connectSrc:      ["'self'"],
      fontSrc:         ["'self'"],
      objectSrc:       ["'none'"],
      baseUri:         ["'self'"],
      formAction:      ["'self'"],
      frameAncestors:  ["'none'"],
    },
  },
  // HSTS: 1 year, include subdomains (only effective on HTTPS)
  strictTransportSecurity: { maxAge: 31536000, includeSubDomains: true },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

// Rate limiting: protect form submission and newsletter endpoints from spam
const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Твърде много заявки. Моля, изчакайте 15 минути и опитайте отново.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const newsletterLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Твърде много заявки. Моля, изчакайте един час и опитайте отново.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the frontend from /public
app.use(express.static(path.join(__dirname, 'public'), {
  etag: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(js|css)$/.test(filePath)) {
      // JS/CSS may change when admin edits site content — always revalidate
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(svg|png|jpg|jpeg|webp|ico|woff2|woff)$/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
  }
}));

// API routes
app.use('/api/appointments', formLimiter,       appointmentsRouter);
app.use('/api/newsletter',   newsletterLimiter, newsletterRouter);
app.use('/api/settings',     settingsRouter);
app.use('/api/faq',          faqRouter);
app.use('/api/features',     featuresRouter);
app.use('/api/services',     servicesRouter);
app.use('/api/reviews',      reviewsRouter);

// Admin panel (login-protected via JS Basic Auth)
app.use('/admin', adminRouter);

// Privacy & Cookie policy pages — content editable from admin panel
function policyPage(key, title) {
  return (req, res) => {
    const db = require('./database/db');
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    const content = row ? row.value : '';
    res.send(`<!DOCTYPE html>
<html lang="bg">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Дентална клиника Д-р Инна Атанасова</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Manrope',system-ui,sans-serif;color:#1A2330;background:#F7FAFC;line-height:1.7}
  .wrap{max-width:800px;margin:0 auto;padding:48px 24px}
  .back{display:inline-flex;align-items:center;gap:6px;color:#2A7FD4;text-decoration:none;font-size:14px;font-weight:600;margin-bottom:32px}
  .back:hover{text-decoration:underline}
  h1,h2,h3{color:#0F2A45;margin-bottom:16px;line-height:1.3}
  h1{font-size:2rem;border-bottom:2px solid #DDE4EC;padding-bottom:16px;margin-bottom:28px}
  h2{font-size:1.3rem;margin-top:32px}
  p{margin-bottom:16px;color:#1A2330}
  ul,ol{margin:0 0 16px 24px}
  li{margin-bottom:6px}
  a{color:#2A7FD4}
</style>
</head>
<body>
<div class="wrap">
  <a href="/" class="back">← Обратно към сайта</a>
  ${content}
</div>
</body>
</html>`);
  };
}

app.get('/privacy-policy', policyPage('privacy_policy', 'Политика за поверителност'));
app.get('/privacy-policy.html', policyPage('privacy_policy', 'Политика за поверителност'));
app.get('/cookie-policy', policyPage('cookie_policy', 'Политика за бисквитки'));
app.get('/cookie-policy.html', policyPage('cookie_policy', 'Политика за бисквитки'));

// Fallback — always serve index.html for unknown paths
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\nДентална клиника — сървър стартиран`);
  console.log(`  Уебсайт:         http://localhost:${PORT}`);
  console.log(`  Администрация:   http://localhost:${PORT}/admin\n`);
});
