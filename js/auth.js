export const getToken = () => localStorage.getItem('token');
export const getEmail = () => localStorage.getItem('email');
export const isSignedIn = () => !!getToken();
export function setSession(token, email) { localStorage.setItem('token', token); localStorage.setItem('email', email); }
export function logout() { localStorage.removeItem('token'); localStorage.removeItem('email'); location.href = 'index.html'; }
export function requireAuth() { if (!isSignedIn()) { location.replace('login.html'); throw new Error('Not signed in'); } }
