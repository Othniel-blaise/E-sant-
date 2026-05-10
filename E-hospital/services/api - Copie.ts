export const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.36:3000').replace(/\/$/, '');

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function request<T = any>(
  path: string,
  method: HttpMethod = 'GET',
  body?: any,
  token?: string
): Promise<T> {
  const safePath = path.startsWith('/') ? path : `/${path}`;
  const url = `${BASE_URL}${safePath}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : (await res.text());

  if (!res.ok) {
    const message = (data as any)?.error || (typeof data === 'string' ? data : 'Erreur serveur');
    throw new Error(message);
  }

  return data as T;
}


