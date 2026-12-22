export interface Item {
  id: number;
  name: string;
}

export interface Booking {
  id: number;
  hour: number;
  userId: number;
  userName: string;
}

export interface Session {
  token: string;
  id: number;
  name: string;
  role: 'user' | 'admin';
}

export function loadSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem('session') ?? 'null');
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (session) localStorage.setItem('session', JSON.stringify(session));
  else localStorage.removeItem('session');
}

export async function api<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = loadSession()?.token;
  const res = await fetch(url, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (res.status === 401 && token) {
    saveSession(null);
    location.reload();
  }
  if (!res.ok) throw new Error(data.error);
  return data as T;
}
