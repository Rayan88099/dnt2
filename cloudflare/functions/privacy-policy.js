import { policyPageHtml } from './_lib/policy.js';

export async function onRequestGet({ env }) {
  const row     = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind('privacy_policy').first();
  const content = row ? row.value : '';
  return new Response(policyPageHtml('Политика за поверителност', content), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
