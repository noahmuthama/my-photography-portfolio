import './theme.js';
import { toggleTheme } from './theme.js';
import { isSignedIn, getEmail, logout } from './auth.js';
import { esc } from './api.js';
export function renderNavbar() {
  const el = document.getElementById('navbar');
  const user = isSignedIn()
    ? `<a class="btn small" href="dashboard.html">Dashboard</a><button class="btn small" id="out">Log out</button><span class="avatar" title="${esc(getEmail())}">${esc((getEmail() || '?')[0].toUpperCase())}</span>`
    : `<a class="btn small primary" href="login.html">Sign in</a>`;
  el.innerHTML = `<nav class="nav"><div class="wrap"><a class="logo" href="index.html">Portfolio</a><button class="btn small" id="theme" aria-label="Toggle theme">Theme</button>${user}</div></nav>`;
  el.querySelector('#theme').onclick = toggleTheme;
  const out = el.querySelector('#out'); if (out) out.onclick = logout;
}
