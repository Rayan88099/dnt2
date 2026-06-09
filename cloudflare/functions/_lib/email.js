function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendAppointmentEmail(env, { name, phone, email, service, message }) {
  if (!env.NOTIFY_EMAIL || !env.FROM_EMAIL) return;

  const adminUrl = `${env.SITE_URL || ''}/admin`;

  const html = `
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
  `;

  const res = await fetch('https://api.mailchannels.net/tx/v1/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: env.NOTIFY_EMAIL }] }],
      from: { email: env.FROM_EMAIL, name: 'Дентална клиника Д-р Атанасова' },
      subject: `Ново запитване за час — ${name}`,
      content: [{ type: 'text/html', value: html }],
    }),
  });

  if (!res.ok) throw new Error(`MailChannels ${res.status}: ${await res.text()}`);
}
