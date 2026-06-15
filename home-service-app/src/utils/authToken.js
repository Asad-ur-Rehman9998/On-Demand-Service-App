import { auth } from '../firebase';

export async function getAuthToken() {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    localStorage.setItem('firebaseIdToken', token);
    return token;
  }
  return localStorage.getItem('firebaseIdToken');
}

export function resolveMediaUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = 'http://127.0.0.1:8000';
  return path.startsWith('/') ? `${base}${path}` : `${base}/${path}`;
}
