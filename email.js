'use strict';
const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (!transporter && process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST,
      port:   parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth:   { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendAppointmentEmail({ name, phone, email, service, message }) {
  const t = getTransporter();
  if (!t || !process.env.NOTIFY_EMAIL) return;

  const adminUrl = `${process.env.SITE_URL || 'http://localhost:3000'}/admin`;

  await t.sendMail({
    from:    `"Дентална клиника Д-р Атанасова" <${process.env.SMTP_USER}>`,
    to:      process.env.NOTIFY_EMAIL,
    subject: `Ново запитване за час — ${name}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">
        <div style="background:#2A7FD4;padding:20px 24px;border-radius:8px 8px 0 0">
          <h2 style="color:#fff;margin:0;font-size:18px">🦷 Ново запитване за час</h2>
        </div>
        <div style="border:1px solid #DDE4EC;border-top:none;border-radius:0 0 8px 8px;padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 4px;color:#5A6B7A;width:120px">Ime:</td>
                <td style="padding:8px 4px;font-weight:600">${esc(name)}</td></tr>
            <tr style="background:#F7FAFC">
                <td style="padding:8px 4px;color:#5A6B7A">Телефон:</td>
                <td style="padding:8px 4px"><a href="tel:${esc(phone)}" style="color:#2A7FD4">${esc(phone)}</a></td></tr>
            <tr><td style="padding:8px 4px;color:#5A6B7A">Имейл:</td>
                <td style="padding:8px 4px">${email ? `<a href="mailto:${esc(email)}" style="color:#2A7FD4">${esc(email)}</a>` : '—'}</td></tr>
            <tr style="background:#F7FAFC">
                <td style="padding:8px 4px;color:#5A6B7A">Услуга:</td>
                <td style="padding:8px 4px">${esc(service || '—')}</td></tr>
            <tr><td style="padding:8px 4px;color:#5A6B7A;vertical-align:top">Съобщение:</td>
                <td style="padding:8px 4px">${esc(message)}</td></tr>
          </table>
          <div style="margin-top:20px;text-align:center">
            <a href="${adminUrl}" style="background:#2A7FD4;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;display:inline-block">
              Отвори в администраторския панел →
            </a>
          </div>
        </div>
        <p style="color:#5A6B7A;font-size:11px;text-align:center;margin-top:12px">
          Дентална клиника Д-р Инна Атанасова · ул. „Лавски рид" 4, ж.к. Манастирски ливади, 1680 София
        </p>
      </div>
    `,
  });
}

module.exports = { sendAppointmentEmail };
