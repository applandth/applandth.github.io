// Appland.TH home: draws the land map, plants a flag (the app's icon) on every land that has an app, and shows the
// chosen land's details. The app cards under the map come from the same list (map.js APPS).
(() => {
  const M = window.APPLAND_MAP, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.paint($('mapc'));
  const pct = (i, w) => [((i % M.W) + .5) / M.W * 100, (((i / M.W) | 0) + .5) / M.H * 100];

  // flags: one per land with an app; lands still waiting get a quiet name tag when chosen
  const flags = $('flags');
  for (const r of M.regs) {
    if (!r.app) continue;
    const [x, y] = pct(r.heart), a = M.APPS[r.app];
    const b = document.createElement('button'); b.type = 'button'; b.className = 'flag' + (r.app === 'soon' ? ' flag-soon' : ''); b.dataset.k = r.k;
    b.style.left = x + '%'; b.style.top = y + '%';
    if (a) { b.style.setProperty('--c', a.color); b.innerHTML = `<span class="cloth"><img src="${esc(a.icon)}" alt=""></span><span class="pole"></span><span class="tag">${esc(a.name)}</span>`; b.setAttribute('aria-label', `${a.name}: ${a.sub}`); }
    else { b.innerHTML = '<span class="cloth">?</span><span class="pole"></span><span class="tag">เมืองใหม่</span>'; b.setAttribute('aria-label', 'เมืองใหม่ กำลังสร้าง'); }
    flags.appendChild(b);
  }

  // two flags close together: the lower one shows its name above its flag so the names never overlap
  const fl = [...flags.children].map(f => ({ f, x: parseFloat(f.style.left), y: parseFloat(f.style.top) })).sort((a, b) => a.y - b.y);
  fl.forEach((a, i) => fl.slice(0, i).forEach(b => { if (Math.abs(a.x - b.x) < 13 && a.y - b.y < 14) a.f.classList.add('tag-up'); }));

  let cur = -1;
  function pick(k, scroll) {
    cur = k; const r = M.regs[k], a = r.app && M.APPS[r.app];
    M.outline($('maph'), k, a ? a.color : '#FFFFFF');
    document.querySelectorAll('.flag').forEach(f => f.setAttribute('aria-pressed', +f.dataset.k === k));
    const info = $('info');
    if (a) info.innerHTML = `<div class="info-in" style="--c:${a.color}"><img src="${esc(a.icon)}" alt="" width="72" height="72"><div>
      <p class="land">🚩 ${esc(r.name)}</p><h2>${esc(a.name)} <span>${esc(a.sub)}</span></h2><p>${esc(a.desc)}</p>
      <ul class="tags">${a.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul><div class="links"><a class="btn" href="${esc(a.href)}">${esc(a.cta)}</a>${a.extra ? `<a class="btn btn-ghost" href="${esc(a.extra.href)}">🃏 ${esc(a.extra.label)}</a>` : ''}</div></div></div>`;
    else if (r.app === 'soon') info.innerHTML = `<div class="info-in soonbox"><div class="fog" aria-hidden="true">?</div><div>
      <p class="land">🏗️ ${esc(r.name)}</p><h2>เมืองใหม่ <span>กำลังสร้าง</span></h2><p>ยังบอกไม่ได้ว่าคืออะไร 🤫 ติดตามความคืบหน้าได้ที่เพจ Appland.TH</p>
      <a class="btn" href="https://www.facebook.com/appland.th">ติดตามเพจ</a></div></div>`;
    else info.innerHTML = `<div class="info-in emptybox"><div class="fog" aria-hidden="true">🪧</div><div>
      <p class="land">ดินแดนว่าง</p><h2>${esc(r.name)}</h2><p>ยังไม่มีแอปมาปักธง ถ้าอยากได้แอปอะไร ทักมาเล่าไอเดียได้ แอปของคุณอาจได้ปักธงที่นี่</p>
      <a class="btn" href="https://www.facebook.com/appland.th">เสนอไอเดียแอป</a></div></div>`;
    if (scroll) info.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  flags.addEventListener('click', e => { const f = e.target.closest('.flag'); if (f) pick(+f.dataset.k, true); });
  const mapEl = $('map'), cell = e => { const b = mapEl.getBoundingClientRect(); return M.at(Math.floor((e.clientX - b.left) / b.width * M.W), Math.floor((e.clientY - b.top) / b.height * M.H)); };
  mapEl.addEventListener('click', e => { if (e.target.closest('.flag')) return; const k = cell(e); if (k >= 0) pick(k, true); });
  let hov = -1;
  mapEl.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const k = cell(e); mapEl.style.cursor = k >= 0 ? 'pointer' : 'default';
    if (k !== hov) { hov = k; const r = M.regs[k]; M.outline($('maph'), k >= 0 ? k : cur, k >= 0 ? (r.app && M.APPS[r.app] ? M.APPS[r.app].color : '#FFFFFF') : (M.APPS[M.regs[cur].app] || {}).color || '#FFFFFF'); } });
  mapEl.addEventListener('pointerleave', () => { hov = -1; pick(cur, false); });

  // the app cards under the map
  const list = Object.entries(M.APPS).map(([id, a]) => ({ id, a, r: M.regs.find(r => r.app === id) }));
  $('applist').innerHTML = list.map(({ id, a, r }) => `<article class="app" style="--c:${a.color}">
    <img src="${esc(a.icon)}" alt="" width="72" height="72"><div class="app-body"><h3>${esc(a.name)} <span>${esc(a.sub)}</span></h3>
    <p>${esc(a.desc)}</p><ul class="tags">${a.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="links"><a class="btn" href="${esc(a.href)}">${esc(a.cta)}</a>${a.extra ? `<a class="btn btn-ghost" href="${esc(a.extra.href)}">🃏 ${esc(a.extra.label)}</a>` : ''}<button type="button" class="btn btn-ghost" data-show="${r ? r.k : -1}">ดูบนแผนที่</button></div></div></article>`).join('');
  $('applist').addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (!b) return; const k = +b.dataset.show; if (k < 0) return;
    pick(k, false); const sc = $('mapscroll'), [x] = pct(M.regs[k].heart); sc.scrollTo({ left: sc.scrollWidth * x / 100 - sc.clientWidth / 2, behavior: 'smooth' }); $('map').scrollIntoView({ behavior: 'smooth', block: 'center' }); });

  // start on Puna's land; on a phone the wide map starts scrolled to it
  const start = M.regs.find(r => r.app === 'puna');
  pick(start.k, false);
  const sc = $('mapscroll'); if (sc.scrollWidth > sc.clientWidth) { const [x] = pct(start.heart); sc.scrollLeft = sc.scrollWidth * x / 100 - sc.clientWidth / 2; } else $('hint').hidden = true;
})();
