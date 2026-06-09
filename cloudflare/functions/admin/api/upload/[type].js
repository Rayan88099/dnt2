import { checkAuth } from '../../../_lib/auth.js';

const ALLOWED_TYPES = ['hero', 'about'];

export async function onRequestPost(context) {
  const { request, env, params } = context;

  if (!checkAuth(request, env))
    return Response.json({ error: 'Невалидни данни за вход.' }, { status: 401 });

  if (!ALLOWED_TYPES.includes(params.type))
    return Response.json({ error: 'Невалиден тип.' }, { status: 400 });

  let formData;
  try { formData = await request.formData(); }
  catch { return Response.json({ error: 'Невалидни данни.' }, { status: 400 }); }

  const file = formData.get('image');
  if (!file || typeof file === 'string')
    return Response.json({ error: 'Не е избрано изображение.' }, { status: 400 });

  if (!/^image\/(jpeg|png|webp|gif)/.test(file.type))
    return Response.json({ error: 'Само изображения (jpeg, png, webp, gif).' }, { status: 400 });

  if (file.size > 8 * 1024 * 1024)
    return Response.json({ error: 'Файлът е твърде голям (макс. 8MB).' }, { status: 400 });

  const extParts = file.name.split('.');
  const ext      = extParts.length > 1 ? '.' + extParts.pop().toLowerCase() : '.jpg';
  const key      = `${params.type}-${Date.now()}${ext}`;

  await env.R2.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  const settingKey = params.type === 'hero' ? 'hero_image_url' : 'about_image_url';
  const url        = `/uploads/${key}`;

  await env.DB
    .prepare('UPDATE settings SET value = ? WHERE key = ?')
    .bind(url, settingKey)
    .run();

  return Response.json({ success: true, url });
}
