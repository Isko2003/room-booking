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

export async function api<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: { 'content-type': 'application/json', ...options.headers },
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data as T;
}
