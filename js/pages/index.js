import { api, esc } from '../api.js';
import { renderNavbar } from '../navbar.js';
renderNavbar();
const app = document.getElementById('app');
const slug = new URLSearchParams(location.search).get('p');
const img = (id, w) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
function embed(url) {
  const y = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/), v = url.match(/vimeo\.com\/(\d+)/);
  if (y) return `https://www.youtube.com/embed/${y[1]}`;
  if (v) return `https://player.vimeo.com/video/${v[1]}`;
  return url;
}
function mediaHtml(m) {
  if (m.type === 'photo') return `<img loading="lazy" src="${img(m.driveFileId, 1000)}" data-full="${img(m.driveFileId, 2000)}" alt="${esc(m.title)}">`;
  const src = m.videoUrl ? embed(m.videoUrl) : `https://drive.google.com/file/d/${m.driveFileId}/preview`;
  return `<iframe loading="lazy" src="${esc(src)}" allowfullscreen title="${esc(m.title)}"></iframe>`;
}
function render({ portfolio, categories, media }) {
  document.title = portfolio.title;
  const chips = [`<button class="chip on" data-c="">All</button>`, ...categories.map(c => `<button class="chip" data-c="${esc(c.categoryId)}">${esc(c.name)}</button>`)].join('');
  app.innerHTML = `<h1>${esc(portfolio.title)}</h1><p class="muted">${esc(portfolio.bio)}</p><div class="chips">${chips}</div><div class="grid" id="grid"></div>`;
  const draw = c => {
    const items = media.filter(m => !c || m.categoryId === c);
    app.querySelector('#grid').innerHTML = items.length ? items.map(m => `<div class="item">${mediaHtml(m)}${m.title ? `<p>${esc(m.title)}</p>` : ''}</div>`).join('') : '<p class="muted">Nothing here yet.</p>';
  };
  draw('');
  app.querySelector('.chips').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    app.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.c);
  };
  app.querySelector('#grid').onclick = e => {
    if (e.target.tagName !== 'IMG') return;
    const box = document.createElement('div'); box.className = 'lightbox';
    box.innerHTML = `<img src="${e.target.dataset.full}" alt="">`; box.onclick = () => box.remove(); document.body.append(box);
  };
}
function askCode(wrong) {
  app.innerHTML = `<div class="narrow"><h1>Private portfolio</h1><p class="muted">Enter the access code from the owner.</p>
  <form id="f"><input id="code" required autocomplete="off"><p class="msg">${wrong ? 'That code is not correct.' : ''}</p><button class="btn primary">View portfolio</button></form></div>`;
  app.querySelector('#f').onsubmit = e => { e.preventDefault(); const c = app.querySelector('#code').value.trim(); localStorage.setItem('ac_' + slug, c); load(c, true); };
}
async function load(code, tried) {
  try {
    const d = await api('getPortfolio', { slug, accessCode: code || localStorage.getItem('ac_' + slug) || '' });
    if (d.locked) return askCode(tried);
    render(d);
  } catch { app.innerHTML = '<p class="muted center">Portfolio not found.</p>'; }
}
async function directory() {
  app.innerHTML = '<h1>Photographers</h1><p class="muted">Loading...</p>';
  try {
    const list = await api('listPublic');
    document.title = 'Portfolio';
    app.innerHTML = '<h1>Photographers</h1><p class="muted">Browse portfolios of photography and videography.</p><div class="grid" id="dir"></div>';
    app.querySelector('#dir').innerHTML = list.length ? list.map(p => `<div class="item"><a href="?p=${encodeURIComponent(p.slug)}" style="text-decoration:none;color:inherit;display:block">
      ${p.coverId ? `<img loading="lazy" style="cursor:pointer" src="${img(p.coverId, 800)}" alt="${esc(p.title)}">` : ''}
      <p><strong style="color:var(--text)">${esc(p.title)}</strong><br>${esc(p.bio) || esc(p.count) + ' works'}</p></a></div>`).join('')
      : '<p class="muted">No portfolios yet. Sign in to create yours.</p>';
  } catch { app.innerHTML = '<h1>Photographers</h1><p class="muted">Could not load portfolios. Check your connection and try again.</p>'; }
}
if (!slug) directory(); else load();