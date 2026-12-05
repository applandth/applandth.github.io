// Appland.TH · the land map: one pixel-art continent split into 12 lands with natural, irregular borders.
// Lands that hold an app fly a flag with the app's icon. Everything is drawn here from a fixed seed (same map on
// every visit): the coast and lands from noise, each land's scenery (fields, forests, peaks, dunes, lakes...) from
// small pixel sprites. © Appland.TH.
(() => {
  const W = 320, H = 200, SEED = 20261205;

  // ---------- the lands (land index = region order from the generator; biome = its scenery) ----------
  const APPS = {
    puna: { name: 'ปูนา', sub: 'Puna · แอปสร้างนิสัย', icon: 'img/puna.png', color: '#2F7D5B', href: 'puna/', cta: 'ดูและดาวน์โหลดปูนา',
      desc: 'สร้างนิสัยดี จัดตารางงาน ดูแลสุขภาพ และออกกำลังกายตามหุ่น 3 มิติ มีวิดเจ็ต 8 แบบ ข้อมูลอยู่ในเครื่องคุณ', tags: ['Android', 'ฟรี ไม่มีโฆษณา', '10 ภาษา'] },
    pokker: { name: 'Pokker', sub: 'เกมการ์ดปาร์ตี้', icon: 'img/pokker.png', color: '#E8336F', href: 'pokker/', cta: 'เล่น Pokker',
      desc: 'เกมการ์ดเล่นกับเพื่อน 1,600+ การ์ด 32 หมวด ตั้งระดับความท้าทายได้ เล่นในเว็บหรือลงแอปก็ได้', tags: ['เว็บ', 'Android', 'ฟรี'] },
    dubthai: { name: 'DubThai', sub: 'พากย์ไทยด้วย AI', icon: 'img/dubthai.png', color: '#4F5BF0', href: 'https://github.com/applandth/dubthai', cta: 'ดูวิธีติดตั้ง DubThai',
      desc: 'ดูหนังและคลิปจาก Netflix YouTube Disney+ Prime Video แล้วได้เสียงพากย์ไทยจาก AI ที่รันบนคอมของคุณเอง', tags: ['Windows 10/11', 'ทดลองใช้'] },
    opentool: { name: 'OpenTool', sub: 'เครื่องมือทำงานออนไลน์', icon: 'img/opentool.png', color: '#C9603F', href: 'opentool/', cta: 'เปิด OpenTool',
      desc: 'สร้าง QR Code ใส่โลโก้ รวมและแปลง PDF ใส่ลายน้ำเอกสาร และกระดาษโน้ตพิมพ์ได้ ทำงานในเบราว์เซอร์ ไม่ต้องสมัคร', tags: ['เว็บ', 'ไม่เก็บข้อมูล'] },
    encoder: { name: 'Pokker Card Encoder', sub: 'เครื่องมือสร้างการ์ด', icon: 'img/encoder.png', color: '#7A4FD8', href: 'https://github.com/applandth/POKKER---import-card', cta: 'ดาวน์โหลดเครื่องมือ',
      desc: 'สร้างการ์ด Pokker เองจาก Excel หรือ JSON แล้วออกเป็นรูปพร้อมใช้', tags: ['Windows .exe'] },
    aihub: { name: 'AI Usage Hub', sub: 'ดูโควตา AI', icon: 'img/aihub.png', color: '#0E8A9A', href: 'https://github.com/applandth/AI-Usage-Hub', cta: 'ดูวิธีติดตั้ง',
      desc: 'ดูโควตาการใช้ AI กว่า 39 บริการ (Claude, ChatGPT, Gemini ฯลฯ) ในถาดไอคอนของ Windows', tags: ['Windows'] },
  };
  // biome → land name; app → which land it rules (set in LAND_OF below once the regions are known)
  const BIOME_NAME = { paddy: 'ทุ่งนาต้นน้ำ', meadow: 'ทุ่งดอกไม้', hills: 'เนินเขาหมู่บ้าน', mountain: 'เทือกเขาหิน', forest: 'ป่าใหญ่', savanna: 'ทุ่งหญ้าสะวันนา',
    jungle: 'ป่าดิบชื้น', snow: 'ดินแดนหิมะ', pine: 'ป่าสนเหนือ', desert: 'ทะเลทราย', swamp: 'หนองน้ำ', volcano: 'ภูเขาไฟ', lakes: 'แดนทะเลสาบ' };

  // ---------- seeded noise ----------
  const rnd = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(SEED);
  const hash = (x, y, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const noise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, sm = t => t * t * (3 - 2 * t);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s), u = sm(xf), v = sm(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, s, o = 4) => { let v = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { v += noise(x * f, y * f, s + i * 31) * a; n += a; a *= .5; f *= 2; } return v / n; };

  // ---------- land and sea ----------
  const idx = (x, y) => y * W + x, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const land = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - W / 2) / (W * .66), dy = (y - H / 2) / (H * .64), r = Math.sqrt(dx * dx + dy * dy);
    const e = fbm(x / 46, y / 46, 7) * .95 + fbm(x / 13, y / 13, 91, 3) * .22;
    land[idx(x, y)] = e + .62 - r * 1.02 > .62 ? 1 : 0;
  }
  // components: keep the big continent; small islands join the nearest land later
  const comp = new Int32Array(W * H).fill(-1), sizes = [];
  for (let i = 0; i < W * H; i++) if (land[i] && comp[i] < 0) { let n = 0; const st = [i]; comp[i] = sizes.length;
    while (st.length) { const c = st.pop(); n++; const cx = c % W, cy = (c / W) | 0; for (const [ox, oy] of N4) { const nx = cx + ox, ny = cy + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = idx(nx, ny); if (land[j] && comp[j] < 0) { comp[j] = sizes.length; st.push(j); } } }
    sizes.push(n); }
  const main = sizes.indexOf(Math.max(...sizes));
  for (let i = 0; i < W * H; i++) if (land[i] && sizes[comp[i]] < 6) land[i] = 0; // specks of one pixel look like noise

  // BFS distance (in cells) from a set of sources over a mask
  const bfs = (src, pass) => { const d = new Int16Array(W * H).fill(9999), q = []; for (const i of src) { d[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % W, cy = (c / W) | 0; for (const [ox, oy] of N4) { const nx = cx + ox, ny = cy + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = idx(nx, ny); if (pass(j) && d[j] > d[c] + 1) { d[j] = d[c] + 1; q.push(j); } } }
    return d; };
  const coastW = [], coastL = [];
  for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; for (const [ox, oy] of N4) { const nx = x + ox, ny = y + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; if (land[idx(nx, ny)] !== land[i]) { (land[i] ? coastL : coastW).push(i); break; } } }
  const seaDist = bfs(coastW, j => !land[j]);   // water: how far from the shore
  const inland = bfs(coastL, j => !!land[j]);   // land: how far from the shore

  // ---------- 12 lands: seeds spread over the continent, borders warped by noise ----------
  const cells = []; for (let i = 0; i < W * H; i++) if (land[i] && comp[i] === main && inland[i] > 4) cells.push(i);
  const seeds = [cells[Math.floor(rnd() * cells.length)]];
  while (seeds.length < 12) { let best = -1, bd = -1;
    for (let k = 0; k < cells.length; k += 7) { const c = cells[k], cx = c % W, cy = (c / W) | 0; let m = 1e9;
      for (const s of seeds) { const dx = (s % W) - cx, dy = ((s / W) | 0) - cy; m = Math.min(m, dx * dx + dy * dy * 1.6); } if (m > bd) { bd = m; best = c; } }
    seeds.push(best); }
  const SX = seeds.map(s => s % W), SY = seeds.map(s => (s / W) | 0);
  const reg = new Int8Array(W * H).fill(-1);
  for (let i = 0; i < W * H; i++) if (land[i]) { const x = i % W, y = (i / W) | 0;
    const wx = x + (fbm(x / 22, y / 22, 301) - .5) * 46, wy = y + (fbm(x / 22, y / 22, 302) - .5) * 34;
    let b = 0, bd = 1e9; for (let k = 0; k < 12; k++) { const dx = SX[k] - wx, dy = SY[k] - wy, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = k; } } reg[i] = b; }
  // each land is one piece (plus its islands): stray bits of the continent join the land around them
  for (let pass = 0; pass < 3; pass++) {
    const seen = new Uint8Array(W * H);
    for (let k = 0; k < 12; k++) { const st = [seeds[k]]; seen[seeds[k]] = 1;
      while (st.length) { const c = st.pop(), cx = c % W, cy = (c / W) | 0; for (const [ox, oy] of N4) { const nx = cx + ox, ny = cy + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = idx(nx, ny); if (!seen[j] && reg[j] === k) { seen[j] = 1; st.push(j); } } } }
    for (let i = 0; i < W * H; i++) if (land[i] && comp[i] === main && !seen[i]) { const x = i % W, y = (i / W) | 0;
      for (const [ox, oy] of N4) { const j = idx(Math.min(W - 1, Math.max(0, x + ox)), Math.min(H - 1, Math.max(0, y + oy))); if (land[j] && seen[j] && reg[j] !== reg[i]) { reg[i] = reg[j]; break; } } }
  }
  // islands: belong to the nearest land across the water
  for (let i = 0; i < W * H; i++) if (land[i] && comp[i] !== main) { const x = i % W, y = (i / W) | 0; let b = 0, bd = 1e9;
    for (let j = 0; j < W * H; j += 3) if (land[j] && comp[j] === main) { const dx = (j % W) - x, dy = ((j / W) | 0) - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = reg[j]; } } reg[i] = b; }

  // per land: distance from its border (to find a calm middle for the flag and keep scenery off the borders)
  const edge = []; for (let i = 0; i < W * H; i++) if (land[i]) { const x = i % W, y = (i / W) | 0; for (const [ox, oy] of N4) { const nx = x + ox, ny = y + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) { edge.push(i); break; } const j = idx(nx, ny); if (!land[j] || reg[j] !== reg[i]) { edge.push(i); break; } } }
  const deep = bfs(edge, j => !!land[j]);
  const regs = Array.from({ length: 12 }, (_, k) => ({ k, n: 0, cx: 0, cy: 0, heart: seeds[k], hd: 0 }));
  for (let i = 0; i < W * H; i++) if (land[i] && comp[i] === main) { const r = regs[reg[i]]; r.n++; r.cx += i % W; r.cy += (i / W) | 0; if (deep[i] > r.hd) { r.hd = deep[i]; r.heart = i; } }
  regs.forEach(r => { r.cx /= r.n; r.cy /= r.n; });

  // ---------- which land gets which scenery and app: north is cold, south is dry ----------
  const order = regs.slice().sort((a, b) => a.cy - b.cy); // north → south
  const north = order.slice(0, 3).sort((a, b) => a.cx - b.cx), mid = order.slice(3, 9).sort((a, b) => a.cx - b.cx), south = order.slice(9).sort((a, b) => a.cx - b.cx);
  const plan = new Map();
  [['pine', null], ['snow', null], ['mountain', 'opentool']].forEach(([b, a], i) => plan.set(north[i].k, { biome: b, app: a }));
  [['swamp', null], ['forest', 'encoder'], ['paddy', 'puna'], ['meadow', 'pokker'], ['hills', 'dubthai'], ['volcano', null]].forEach(([b, a], i) => plan.set(mid[i].k, { biome: b, app: a }));
  [['jungle', 'soon'], ['savanna', 'aihub'], ['desert', null]].forEach(([b, a], i) => plan.set(south[i].k, { biome: b, app: a }));
  regs.forEach(r => Object.assign(r, plan.get(r.k), { name: BIOME_NAME[plan.get(r.k).biome] }));
  const BI = regs.map(r => r.biome);

  // ---------- colours ----------
  const C = {
    deep: '#2457C2', sea: '#2F6FD6', shallow: '#4E8EE6', reef: '#79AEF0', foam: '#DDEBFF',
    sand: '#E8D39A', sand2: '#D9BE7C', border: '#2A2418', ink: '#10213F',
  };
  const GROUND = { // [base, dither] per biome
    paddy: ['#8FCB5A', '#7DBB4C'], meadow: ['#86C969', '#A3D67E'], hills: ['#6DB35A', '#5EA34E'], mountain: ['#93A777', '#86996B'], forest: ['#3E8E4A', '#357F41'],
    savanna: ['#CDBE62', '#BFAE55'], jungle: ['#2F8B52', '#287A47'], snow: ['#EEF4FA', '#DCE7F2'], pine: ['#4F8A68', '#45795C'], desert: ['#EBCB86', '#E0BD74'],
    swamp: ['#5E7F4A', '#53723F'], volcano: ['#6B5D58', '#5C4F4A'], lakes: ['#7CC07A', '#6CB06B'] };

  // ---------- sprites: one character = one pixel ----------
  const SP = {
    pine: ['..a..', '.aaa.', '..a..', '.aaa.', 'aaaaa', '..t..'],
    pineS: ['..w..', '.wab.', '..a..', '.waa.', 'awaaa', '..t..'],
    tree: ['.aa.', 'abaa', 'aaab', '.aa.', '.t..'],
    big: ['.aab.', 'aaaaa', 'abaaa', 'aaaba', '.aaa.', '..t..'],
    palm: ['aa.aa', '.aaa.', 'a.t.a', '..t..', '..t..', '.tt..'],
    bush: ['.aa.', 'abaa'],
    cactus: ['.a..', '.a.a', 'aaaa', '.a..', '.a..'],
    rock: ['.gg.', 'ghgg', 'gggh'],
    peak: ['....k....', '...kwk...', '..kwwgk..', '..kgggghk', '.kgggghhk', 'kggghgghk', 'kgggghhhk'],
    hill: ['..aaa..', '.aabaa.', 'aaaaaab'],
    dune: ['..uu..', '.u..u.', 'u....u'],
    reed: ['a.a', 'a.a', '.a.', '.a.'],
    flowerR: ['r', 'a'], flowerY: ['y', 'a'], flowerW: ['w', 'a'],
    lava: ['.oo.', 'oyyo', '.oo.'],
    crater: ['....s....', '..sooos..', '.sgooogs.', 'sggggggg.', 'gggggggggg'],
    hut: ['..rr..', '.rrrr.', 'rrrrrr', '.wwdw.', '.wwdw.'],
    tent: ['...p...', '..ppy..', '.pypyp.', 'pyp.pyp'],
    house: ['..bb..', '.bbbb.', 'bbbbbb', '.wwww.', '.wdww.'],
    tower: ['.c.', 'ccc', '.w.', '.w.', 'www'],
    crane: ['yyyyyyy', 'y....y.', 'y....r.', 'y......', 'y......', 'yy.....'],
    wave: ['f.f', '.f.'],
    boat: ['..w..', '..ww.', 'ddddd', '.ddd.'],
    snowman: ['.w.', 'www', 'www'],
    sign: ['bbb', 'b?b', '.t.'],
    paddyCrab: ['o.o', 'ooo', '.o.'],
  };
  const PAL = (biome) => ({ a: { pine: '#24603F', snow: '#2E6A4C', jungle: '#1F6E3D', forest: '#24683A', swamp: '#3F6A35', savanna: '#7C8B3A', desert: '#4F9A55', hills: '#3F8F45', meadow: '#4B9F4A', paddy: '#4A9A3F', lakes: '#3F8E4A', volcano: '#3F5A3A', mountain: '#5E7A55' }[biome] || '#2F7A40',
    b: { pine: '#3B8058', jungle: '#2E8C50', forest: '#348A4C', hills: '#56A85A', savanna: '#97A44A', meadow: '#62B45C', paddy: '#5BB04E' }[biome] || '#3D8E52',
    t: '#6B4A2B', w: '#FFFFFF', g: '#9A9C93', h: '#74766D', k: '#4A4C46', u: '#C49A52', s: '#CFAE6A', r: '#C2452F', y: '#FFC83D', o: '#F06A2A', p: '#E8336F', d: '#6B4A2B', c: '#1E5BD8', f: '#DDEBFF' });

  // ---------- paint ----------
  function paint(cv) {
    const g = cv.getContext('2d'), img = g.createImageData(W, H), px = img.data;
    const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const put = (i, h) => { const c = hex(h); px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255; };
    for (let i = 0; i < W * H; i++) {
      const x = i % W, y = (i / W) | 0;
      if (!land[i]) { const d = seaDist[i]; put(i, d <= 1 ? C.reef : d <= 4 ? C.shallow : d <= 11 ? C.sea : C.deep);
        if (d === 1 && (x + y * 3) % 5 === 0) put(i, C.foam); continue; }
      const b = BI[reg[i]], gr = GROUND[b], n = fbm(x / 6, y / 6, 55, 2) + hash(x, y, 9) * .25;
      let col = n > .62 ? gr[1] : gr[0];
      if (b === 'paddy') col = (y % 4 === 0) ? '#C9B67A' : ((x >> 3) + (y >> 2)) % 2 ? '#8FCB5A' : '#A3D66C'; // rice terraces with earth banks
      if (b === 'volcano' && n > .7) col = '#4E433F';
      if (inland[i] <= 1 && b !== 'snow' && b !== 'swamp') col = (hash(x, y, 4) > .5) ? C.sand : C.sand2; // beaches
      if (inland[i] <= 1 && b === 'snow') col = '#CFE0EE';
      put(i, col);
    }
    // borders between lands: a dotted dark line, like a map
    for (let i = 0; i < W * H; i++) if (land[i]) { const x = i % W, y = (i / W) | 0;
      const r = x + 1 < W && land[i + 1] && reg[i + 1] !== reg[i], d = y + 1 < H && land[i + W] && reg[i + W] !== reg[i];
      if ((r || d) && (x + y) % 3 !== 2) put(i, C.border); }
    g.putImageData(img, 0, 0);

    const R = rndAt(77);
    const sprite = (name, x, y, biome) => { const s = SP[name], pal = PAL(biome); const h = s.length, w = s[0].length;
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const ch = s[r][c]; if (ch === '.') continue; g.fillStyle = pal[ch] || '#000'; g.fillRect(x - (w >> 1) + c, y - h + 1 + r, 1, 1); } };
    const ok = (x, y, m) => { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false; const i = idx(x, y); return land[i] && deep[i] >= m && inland[i] >= 2; };

    // rivers and lakes first (scenery sits on top)
    const water = (x, y) => { g.fillStyle = C.shallow; g.fillRect(x, y, 1, 1); };
    regs.forEach(r => {
      if (r.biome === 'lakes' || r.biome === 'swamp') { const n = r.biome === 'lakes' ? 5 : 9;
        for (let k = 0, t = 0; k < n && t < 400; t++) { const i = r.heart + Math.floor((R() - .5) * 40) + W * Math.floor((R() - .5) * 26); if (i < 0 || i >= W * H || reg[i] !== r.k || deep[i] < 4) continue;
          const cx = i % W, cy = (i / W) | 0, rx = 2 + Math.floor(R() * (r.biome === 'lakes' ? 5 : 3)), ry = 1 + Math.floor(R() * 2);
          for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) <= 1 + hash(cx + xx, cy + yy, 3) * .4) water(cx + xx, cy + yy); k++; } }
    });
    // Puna's river: from a spring in the rice fields down to the sea (Puna = "spring, headwater")
    const P = regs.find(r => r.app === 'puna');
    if (P) { let i = P.heart, x = i % W, y = (i / W) | 0, steps = 0; const spring = [x, y];
      while (land[idx(x, y)] && steps++ < 400) { g.fillStyle = C.sea; g.fillRect(x, y, 2, 1); g.fillRect(x, y + 1, 1, 1); g.fillStyle = C.reef; g.fillRect(x + 1, y + 1, 1, 1);
        let best = null, bv = 1e9; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const nx = x + ox, ny = y + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const v = inland[idx(nx, ny)] + (noise(nx / 5, ny / 5, 12) - .5) * 2.2 + (steps < 3 ? 0 : 0); if (v < bv) { bv = v; best = [nx, ny]; } }
        if (!best) break; [x, y] = best; }
      g.fillStyle = C.foam; g.fillRect(spring[0] - 1, spring[1] - 1, 3, 1); }

    // scenery per land: a jittered grid inside each land, kind and spacing by biome
    const KIT = {
      paddy: { gap: 11, items: [['hut', .08], ['tree', .35], ['paddyCrab', .05]] },
      meadow: { gap: 6, items: [['flowerR', .25], ['flowerY', .25], ['flowerW', .15], ['bush', .2], ['tree', .15]] },
      hills: { gap: 9, items: [['hill', .45], ['tree', .3], ['house', .1], ['bush', .15]] },
      mountain: { gap: 9, items: [['peak', .75], ['rock', .25]] },
      forest: { gap: 5, items: [['big', .5], ['tree', .45], ['bush', .05]] },
      savanna: { gap: 10, items: [['tree', .2], ['bush', .45], ['rock', .15]] },
      jungle: { gap: 6, items: [['palm', .5], ['big', .45], ['bush', .05]] },
      snow: { gap: 9, items: [['peak', .3], ['pineS', .55], ['snowman', .03]] },
      pine: { gap: 5, items: [['pine', .85], ['rock', .1]] },
      desert: { gap: 11, items: [['dune', .55], ['cactus', .3], ['rock', .1], ['palm', .05]] },
      swamp: { gap: 6, items: [['reed', .55], ['tree', .25], ['bush', .2]] },
      volcano: { gap: 9, items: [['rock', .55], ['lava', .2], ['bush', .1]] },
      lakes: { gap: 8, items: [['tree', .45], ['reed', .2], ['bush', .25]] },
    };
    const items = [];
    for (const r of regs) { const kit = KIT[r.biome], gap = kit.gap;
      for (let y = gap; y < H; y += gap) for (let x = (y / gap) % 2 ? gap >> 1 : 0; x < W; x += gap) {
        const jx = x + Math.floor((R() - .5) * gap * .8), jy = y + Math.floor((R() - .5) * gap * .8);
        if (!ok(jx, jy, 3) || reg[idx(jx, jy)] !== r.k) continue;
        const hx = r.heart % W, hy = (r.heart / W) | 0; if (Math.abs(jx - hx) < 9 && jy > hy - 14 && jy < hy + 5) continue; // room for the flag
        let p = R(), pick = null; for (const [n, w] of kit.items) { if (p < w) { pick = n; break; } p -= w; } if (!pick) continue;
        items.push([pick, jx, jy, r.biome]); } }
    // landmarks: a volcano cone, a big peak, and a village near every flag
    for (const r of regs) { const hx = r.heart % W, hy = (r.heart / W) | 0;
      if (r.biome === 'volcano') items.push(['crater', hx + 12, hy + 2, r.biome]);
      if (r.app && r.app !== 'soon') { const home = { paddy: 'hut', meadow: 'tent', hills: 'house', mountain: 'house', forest: 'hut', savanna: 'hut' }[r.biome] || 'house';
        items.push([home, hx - 8, hy + 2, r.biome], [home, hx + 8, hy + 3, r.biome]); if (r.app === 'aihub') items.push(['tower', hx + 13, hy, r.biome]); }
      if (r.app === 'soon') items.push(['crane', hx + 6, hy + 2, r.biome]);
      if (!r.app) items.push(['sign', hx, hy + 1, r.biome]); }
    // the sea: waves and a few boats
    for (let k = 0; k < 70; k++) { const x = Math.floor(R() * W), y = Math.floor(R() * H); const i = idx(x, y); if (!land[i] && seaDist[i] > 4 && y > 3) items.push([k % 14 === 0 ? 'boat' : 'wave', x, y, 'sea']); }
    items.sort((a, b) => a[2] - b[2]).forEach(([n, x, y, b]) => sprite(n, x, y, b));
  }
  function rndAt(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- highlight one land (outline on the overlay canvas) ----------
  function outline(cv, k, color) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); if (k < 0) return;
    g.fillStyle = color + '33'; for (let i = 0; i < W * H; i++) if (land[i] && reg[i] === k) g.fillRect(i % W, (i / W) | 0, 1, 1);
    g.fillStyle = '#FFFFFF'; for (const i of edge) if (reg[i] === k) g.fillRect(i % W, (i / W) | 0, 1, 1);
  }

  window.APPLAND_MAP = { W, H, regs, APPS, reg, land, paint, outline, at: (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return -1; const i = idx(x, y); return land[i] ? reg[i] : -1; } };
})();
