const KEY = 'crystal-session';
export const loadSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
};

export const saveSession = (session) =>
  session ? sessionStorage.setItem(KEY, JSON.stringify(session)) : sessionStorage.removeItem(KEY);

export async function api(path, { method = 'GET', body } = {}) {
  const token = loadSession()?.token;
  const res = await fetch(`/api/${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    saveSession(null);
    window.location.assign('/');
  }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
