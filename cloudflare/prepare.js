'use strict';
// Подготвя cloudflare/dist/ преди deploy:
// - копира public/ → dist/
// - копира views/admin.html → dist/admin.html  (нужно за ASSETS.fetch в Pages Function)
const { cpSync, mkdirSync, copyFileSync } = require('fs');
const { join } = require('path');

const root = join(__dirname, '..');
const dist = join(__dirname, 'dist');

mkdirSync(dist, { recursive: true });
cpSync(join(root, 'public'), dist, { recursive: true });
copyFileSync(join(root, 'views', 'admin.html'), join(dist, 'admin.html'));
console.log('✓ cloudflare/dist/ е готово за deploy');
