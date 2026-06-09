export function policyPageHtml(title, content) {
  return `<!DOCTYPE html>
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
</html>`;
}
