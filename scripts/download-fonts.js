'use strict';
const https = require('https');
const fs    = require('fs');
const path  = require('path');

const fontsDir = path.join(__dirname, '..', 'public', 'fonts');
fs.mkdirSync(fontsDir, { recursive: true });

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      },
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return get(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on('data',  c => chunks.push(c));
      res.on('end',   ()  => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  const cssUrl = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap';
  process.stdout.write('Fetching font manifest from Google Fonts... ');
  let css = (await get(cssUrl)).toString('utf8');
  console.log('OK');

  const fontUrls = [...new Set(
    [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/g)].map(m => m[1])
  )];
  console.log(`Downloading ${fontUrls.length} font files...`);

  for (const url of fontUrls) {
    const filename = path.basename(new URL(url).pathname);
    const dest = path.join(fontsDir, filename);
    if (!fs.existsSync(dest)) {
      process.stdout.write(`  ${filename}... `);
      fs.writeFileSync(dest, await get(url));
      console.log('OK');
    } else {
      console.log(`  ${filename} — already exists, skipped`);
    }
    css = css.split(url).join(`/fonts/${filename}`);
  }

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'fonts.css'), css, 'utf8');
  console.log('\nDone!');
  console.log(`  ${fontUrls.length} woff2 files saved to: public/fonts/`);
  console.log('  Stylesheet saved to:   public/fonts.css');
}

main().catch(err => { console.error('\nError:', err.message); process.exit(1); });
