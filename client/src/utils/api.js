const API_URL = import.meta.env.VITE_API_URL;

// Calls the server and returns the data. Throws the server's message on error.
export async function api(path, method = 'GET', body) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
