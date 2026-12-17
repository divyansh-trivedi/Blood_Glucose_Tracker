import { getSession, clearSession } from './session';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Small wrapper around fetch. Throws an Error with the server's message.
export async function api(path, method = 'GET', body) {
  const session = getSession();
  const headers = { 'Content-Type': 'application/json' };
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Please try again.');
  }

  // token expired, so go back to login
  if (res.status === 401 && session) {
    clearSession();
    window.location.href = '/login';
  }

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
