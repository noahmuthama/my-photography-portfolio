import { api, esc } from '../api.js';
import { requireAuth } from '../auth.js';
import { renderNavbar } from '../navbar.js';
requireAuth(); renderNavbar();
const app = document.getElementById('app');
const S = { list: [], id: localStorage.getItem('pid') || '', data: null };
const MAX_MB = 25;
const toast = (t, ok) => { const m = app.querySelector('#toast'); if (m) { m.textContent = t; m.className = 'msg' + (ok ? ' ok' : ''); } };
const b64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });

async function boot() {
  try { S.list = await api('listPortfolios'); } catch { return location.replace('login.html'); }
  if (!S.list.find(p => p.portfolioId === S.id)) S.id = S.list[0]?.portfolioId || '';
  S.data = S.id ? await api('getOwnerPortfolio', { portfolioId: S.id }) : null;
  localStorage.setItem('pid', S.id); draw();
}

function draw() {
  const opts = S.list.map(p => `<option value="${esc(p.portfolioId)}" ${p.portfolioId === S.id ? 'selected' : ''}>${esc(p.title)}</option>`).join('');
  let html = `<h1>Dashboard</h1><p id="toast" class="msg"></p>
  <div class="card"><div class="row">${S.list.length ? `<div><label>Portfolio</label><select id="sw">${opts}</select></div>` : ''}
  <form id="newP" class="row"><div><label>New portfolio title</label><input name="title" required></div><div><label>Link name (slug)</label><input name="slug" required pattern="[a-z0-9-]+" placeholder="john-films"></div><button class="btn primary">Create portfolio</button></form></div></div>`;
  if (S.data) {
    const { portfolio: p, categories: cats, media } = S.data;
    html += `<div class="card"><h2>Settings</h2><p class="muted">Public link: <a href="index.html?p=${esc(p.slug)}" target="_blank">index.html?p=${esc(p.slug)}</a></p>
    <form id="setF"><label>Title</label><input name="title" value="${esc(p.title)}" required><label>Bio</label><textarea name="bio" rows="3">${esc(p.bio)}</textarea>
    <label>Access code (leave empty for a public portfolio)</label><input name="accessCode" value="${esc(p.accessCode)}" autocomplete="off">
    <p></p><button class="btn primary">Save settings</button> <button type="button" class="btn danger" data-act="delP">Delete portfolio</button></form></div>
    <div class="card"><h2>Categories</h2><form id="catF" class="row"><div><input name="name" placeholder="Weddings" required></div><div><select name="type"><option value="photo">Photos</option><option value="video">Videos</option></select></div><button class="btn primary">Add category</button></form>
    ${cats.map(c => `<div class="list-item"><span>${esc(c.name)} (${esc(c.type)})</span><button class="btn small danger" data-act="delC" data-id="${esc(c.categoryId)}">Delete</button></div>`).join('') || '<p class="muted">Add a category to start uploading.</p>'}</div>`;
    if (cats.length) html += `<div class="card"><h2>Add work</h2><form id="upF"><div class="row"><div><label>Category</label><select name="categoryId">${cats.map(c => `<option value="${esc(c.categoryId)}" data-t="${esc(c.type)}">${esc(c.name)}</option>`).join('')}</select></div><div><label>Title</label><input name="title"></div></div>
    <label>Photo or video file (max ${MAX_MB} MB)</label><input type="file" name="file" accept="image/*,video/*">
    <label>Or paste a YouTube / Vimeo link</label><input name="videoUrl" placeholder="https://youtu.be/...">
    <p></p><button class="btn primary">Upload</button></form></div>
    <div class="card"><h2>Your work</h2>${media.map(m => `<div class="list-item">${m.type === 'photo' ? `<img class="thumb" src="https://drive.google.com/thumbnail?id=${esc(m.driveFileId)}&sz=w100" alt="">` : '<div class="thumb"></div>'}<span>${esc(m.title || m.type)}</span><button class="btn small danger" data-act="delM" data-id="${esc(m.mediaId)}">Delete</button></div>`).join('') || '<p class="muted">No work uploaded yet.</p>'}</div>`;
  }
  app.innerHTML = html; bind();
}

const run = async (fn, okMsg) => { try { toast('Working...', true); await fn(); await boot(); toast(okMsg, true); } catch (e) { toast(e.message); } };
const fd = f => Object.fromEntries(new FormData(f));

function bind() {
  const q = s => app.querySelector(s);
  if (q('#sw')) q('#sw').onchange = e => { S.id = e.target.value; boot(); };
  q('#newP').onsubmit = e => { e.preventDefault(); run(async () => { const r = await api('createPortfolio', fd(e.target)); S.id = r.portfolioId; }, 'Created'); };
  if (!S.data) return;
  const pid = S.id;
  q('#setF').onsubmit = e => { e.preventDefault(); run(() => api('updatePortfolio', { portfolioId: pid, ...fd(e.target) }), 'Saved'); };
  q('#catF').onsubmit = e => { e.preventDefault(); run(() => api('createCategory', { portfolioId: pid, ...fd(e.target) }), 'Category added'); };
  if (q('#upF')) q('#upF').onsubmit = e => {
    e.preventDefault(); const d = fd(e.target), f = e.target.file.files[0];
    if (!f && !d.videoUrl) return toast('Choose a file or paste a video link.');
    if (f && f.size > MAX_MB * 1048576) return toast(`File is over ${MAX_MB} MB. Use a YouTube or Vimeo link instead.`);
    run(async () => {
      if (f) await api('upload', { portfolioId: pid, categoryId: d.categoryId, title: d.title, fileName: f.name, mimeType: f.type, base64: await b64(f) });
      else await api('addVideo', { portfolioId: pid, categoryId: d.categoryId, title: d.title, videoUrl: d.videoUrl });
    }, 'Uploaded');
  };
  app.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'delP' && confirm('Delete this portfolio and all its work?')) run(async () => { await api('deletePortfolio', { portfolioId: pid }); S.id = ''; }, 'Deleted');
    if (a === 'delC' && confirm('Delete this category and its work?')) run(() => api('deleteCategory', { portfolioId: pid, categoryId: b.dataset.id }), 'Deleted');
    if (a === 'delM' && confirm('Delete this item?')) run(() => api('deleteMedia', { portfolioId: pid, mediaId: b.dataset.id }), 'Deleted');
  };
}
boot();
