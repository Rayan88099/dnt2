export function checkAuth(request, env) {
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return false;

  const decoded  = atob(header.slice(6));
  const colonIdx = decoded.indexOf(':');
  const user     = decoded.slice(0, colonIdx);
  const pass     = decoded.slice(colonIdx + 1);

  return user === env.ADMIN_USER && pass === env.ADMIN_PASS;
}
