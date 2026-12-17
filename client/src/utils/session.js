const KEY = 'sweety_session';

// session = { token, user }
export function getSession() {
  return JSON.parse(localStorage.getItem(KEY));
}

export function saveSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}
