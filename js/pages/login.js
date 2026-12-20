import { api } from '../api.js';
import { setSession, isSignedIn } from '../auth.js';
import { renderNavbar } from '../navbar.js';
renderNavbar();
if (isSignedIn()) location.replace('dashboard.html');
const app = document.getElementById('app');
const step1 = () => {
  app.innerHTML = `<h1>Sign in</h1><p class="muted">Enter your email and we will send a 6-digit code.</p>
  <form id="f"><label>Email</label><input type="email" id="email" required autocomplete="email"><p class="msg" id="msg"></p><button class="btn primary">Send code</button></form>`;
  app.querySelector('#f').onsubmit = async e => {
    e.preventDefault(); const email = app.querySelector('#email').value.trim().toLowerCase(), msg = app.querySelector('#msg');
    msg.textContent = '';
    try { await api('sendCode', { email }); step2(email); } catch (err) { msg.textContent = err.message; }
  };
};
const step2 = email => {
  app.innerHTML = `<h1>Enter your code</h1><p class="muted">Sent to ${email}. It expires in 4 minutes.</p>
  <form id="f"><label>Code</label><input id="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"><p class="msg" id="msg"></p>
  <button class="btn primary">Verify</button> <button type="button" class="btn" id="back">Use another email</button></form>`;
  app.querySelector('#back').onclick = step1;
  app.querySelector('#f').onsubmit = async e => {
    e.preventDefault(); const msg = app.querySelector('#msg');
    try { const d = await api('verifyCode', { email, code: app.querySelector('#code').value.trim() }); setSession(d.token, email); location.href = 'dashboard.html'; }
    catch (err) { msg.textContent = err.message; }
  };
};
step1();
