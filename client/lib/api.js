const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : '');
export const API = configuredApiUrl.replace(/\/+$/, '');

export const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem('tc_token'));
export const setToken = (t) => {
  if (typeof window === 'undefined') return;
  t ? localStorage.setItem('tc_token', t) : localStorage.removeItem('tc_token');
};

export async function api(path, { method = 'GET', body, form } = {}) {
  if (!API) throw new Error('Backend URL is not configured. Set NEXT_PUBLIC_API_URL in Vercel and redeploy the client.');
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }

  let res;
  try {
    res = await fetch(`${API}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const isAuthCall = path.startsWith('/api/auth/login') || path.startsWith('/api/auth/register') || path.startsWith('/api/auth/google');
    if (!isAuthCall && (res.status === 401 || data.code === 'BANNED')) {
      window.dispatchEvent(new CustomEvent('auth:logout', { detail: { message: data.message } }));
    }
    const err = new Error(data.message || 'Something went wrong.');
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

// Avatars are public. Papers, videos and covers need the login token in the URL (for iframes / <video> / <img>).
export function assetUrl(p) {
  if (!p) return null;
  if (p.startsWith('http')) return p;
  const t = getToken();
  return `${API}${p}${p.startsWith('/api/files') && t ? `?token=${t}` : ''}`;
}

export function youtubeEmbed(url) {
  try {
    const u = new URL(url);
    let id = null;
    if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
    else if (u.hostname.includes('youtube.com')) {
      id = u.searchParams.get('v') || (/^\/(embed|shorts)\//.test(u.pathname) ? u.pathname.split('/')[2] : null);
    }
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}
