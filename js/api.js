import { SCRIPT_URL } from './config.js';
// text/plain avoids CORS preflight, which Apps Script cannot answer.
export async function api(action, data = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action, token, ...data }) });
  const j = await res.json();
  if (!j.ok) {
    if (j.error === 'auth') localStorage.removeItem('token');
    throw new Error(j.error || 'Request failed');
  }
  return j.data;
}
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
