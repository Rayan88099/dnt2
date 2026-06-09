'use strict';

function basicAuth(req, res, next) {
  const header = req.headers.authorization;

  if (header && header.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const colonIdx = decoded.indexOf(':');
    const user = decoded.slice(0, colonIdx);
    const pass = decoded.slice(colonIdx + 1);

    if (user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS) {
      return next();
    }
  }

  res.status(401).json({ error: 'Невалидни данни за вход.' });
}

module.exports = basicAuth;
