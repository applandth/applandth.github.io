// Appland.TH · the land map: one pixel-art continent split into 12 lands with natural, irregular borders.
// Lands that hold an app fly a flag with the app's icon. Everything is drawn here from a fixed seed (same map on
// every visit): the coast and lands from noise, each land's scenery (fields, forests, peaks, dunes, lakes...) from
// small pixel sprites. © Appland.TH.
(() => {
  const W = 320, H = 200, SEED = 20261205;

  // ---------- the lands (land index = region order from the generator; biome = its scenery) ----------
  const APPS = {
    puna: { name: 'Puna', sub: 'แอปสร้างนิสัย', icon: 'img/puna.png', color: '#2453D4', href: 'puna/', go: 'ไปหน้า Puna', alt: [{ label: 'ดาวน์โหลด', href: 'puna/#download' }],
      desc: 'สร้างนิสัยดี จัดตารางงาน ดูแลสุขภาพ ทำ IF และออกกำลังกายตามหุ่น 3 มิติ มีธีมกว่า 50 แบบ วิดเจ็ต 13 แบบ (ใหม่: จับเวลาโฟกัส น้ำหนัก + การนอน อารมณ์ ภารกิจ) และไอคอนแอปเลือกได้ 6 แบบ', tags: ['Android', 'ฟรี ไม่มีโฆษณา', '10 ภาษา'] },
    pokker: { name: 'Pokker', sub: 'เกมการ์ดปาร์ตี้', icon: 'img/pokker.png', color: '#E8336F', href: 'pokker/', go: 'ไปหน้า Pokker', alt: [{ label: 'เล่นบนเว็บเลย', href: 'pokker/play/' }, { label: 'สร้างการ์ดเอง', href: 'pokker/play/encoder.html' }],
      desc: 'เกมการ์ดเล่นกับเพื่อน 1,700+ การ์ด 35 หมวด ธีม 12 แบบ มีโหมดครอบครัว สรุปรางวัลตอนจบเกม และการ์ดเทศกาล เล่นในเว็บหรือลงแอปก็ได้', tags: ['เว็บ', 'Android', 'ฟรี', '8 ภาษา'] },
    dubthai: { name: 'DubThai', sub: 'พากย์ไทยด้วย AI', icon: 'img/dubthai.png', color: '#4F5BF0', href: 'https://github.com/applandth/dubthai', go: 'ไปหน้า DubThai บน GitHub', ext: true,
      desc: 'ดูหนังและคลิปจาก Netflix YouTube Disney+ Prime Video แล้วได้เสียงพากย์ไทยจาก AI ที่รันบนคอมของคุณเอง', tags: ['Windows 10/11', 'ทดลองใช้'] },
    opentool: { name: 'OpenTool', sub: 'เครื่องมือทำงานออนไลน์', icon: 'img/opentool.png', color: '#C9603F', href: 'opentool/', go: 'ไปหน้า OpenTool',
      desc: 'สร้าง QR Code ใส่โลโก้ รวมและแปลง PDF ใส่ลายน้ำเอกสาร และกระดาษโน้ตพิมพ์ได้ ทำงานในเบราว์เซอร์ ไม่ต้องสมัคร', tags: ['เว็บ', 'ไม่เก็บข้อมูล'] },
    mongfa: { name: 'Mongfa', sub: 'มองโลกจากเครื่องบิน', icon: 'img/mongfa.png', color: '#1fb8f0', href: 'mongfa/', go: 'ไปหน้า Mongfa', alt: [{ label: 'ลองบนเว็บเลย', href: 'mongfa/app/' }],
      desc: 'นั่งริมหน้าต่างแล้วรู้ว่ากำลังบินผ่านเมืองไหน ภูเขาอะไร ใส่เลขเที่ยวบินของคุณได้ ดูดาว ดาวเทียม ลม และเมฆ โหลดไว้ก่อนแล้วใช้ต่อได้แม้ไม่มีเน็ต และประหยัดแบตตอนพับแอป', tags: ['Android', 'เว็บ', 'ใช้ออฟไลน์ได้', 'ทดลองใช้'] },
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
  // smooth the coast: a cell follows most of its 8 neighbours (no ragged single-pixel teeth)
  for (let pass = 0; pass < 2; pass++) { const nl = land.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let n = 0; for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (ox || oy) n += land[idx(x + ox, y + oy)];
      nl[idx(x, y)] = n >= 5 ? 1 : n <= 3 ? 0 : land[idx(x, y)]; } land.set(nl); }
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
    const wx = x + (fbm(x / 24, y / 24, 301) - .5) * 40, wy = y + (fbm(x / 24, y / 24, 302) - .5) * 30;
    let b = 0, bd = 1e9; for (let k = 0; k < 12; k++) { const dx = SX[k] - wx, dy = SY[k] - wy, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = k; } } reg[i] = b; }
  // each land is one piece (plus its islands): stray bits of the continent join the land around them
  for (let pass = 0; pass < 3; pass++) {
    const seen = new Uint8Array(W * H);
    for (let k = 0; k < 12; k++) { const st = [seeds[k]]; seen[seeds[k]] = 1;
      while (st.length) { const c = st.pop(), cx = c % W, cy = (c / W) | 0; for (const [ox, oy] of N4) { const nx = cx + ox, ny = cy + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = idx(nx, ny); if (!seen[j] && reg[j] === k) { seen[j] = 1; st.push(j); } } } }
    for (let i = 0; i < W * H; i++) if (land[i] && comp[i] === main && !seen[i]) { const x = i % W, y = (i / W) | 0;
      for (const [ox, oy] of N4) { const j = idx(Math.min(W - 1, Math.max(0, x + ox)), Math.min(H - 1, Math.max(0, y + oy))); if (land[j] && seen[j] && reg[j] !== reg[i]) { reg[i] = reg[j]; break; } } }
  }
  // smooth the borders between lands the same way (keeps them natural but without jagged slivers)
  for (let pass = 0; pass < 2; pass++) { const nr = reg.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = idx(x, y); if (!land[i] || comp[i] !== main) continue; const cnt = {};
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const j = idx(x + ox, y + oy); if (land[j] && comp[j] === main) cnt[reg[j]] = (cnt[reg[j]] || 0) + 1; }
      let b = reg[i], bc = 0; for (const k in cnt) if (cnt[k] > bc) { bc = cnt[k]; b = +k; } if (bc >= 6) nr[i] = b; } reg.set(nr); }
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
  [['swamp', null], ['forest', null], ['paddy', 'puna'], ['meadow', 'pokker'], ['hills', 'dubthai'], ['volcano', null]].forEach(([b, a], i) => plan.set(mid[i].k, { biome: b, app: a }));
  [['jungle', 'mongfa'], ['savanna', null], ['desert', null]].forEach(([b, a], i) => plan.set(south[i].k, { biome: b, app: a }));
  regs.forEach(r => Object.assign(r, plan.get(r.k), { name: BIOME_NAME[plan.get(r.k).biome] }));
  // a flag too close to another app's flag moves to the deepest spot of its land that is clear of it
  { const app = regs.filter(r => r.app).sort((a, b) => b.n - a.n), hx = r => r.heart % W, hy = r => (r.heart / W) | 0;
    app.forEach((r, i) => { const others = app.slice(0, i), near = o => Math.hypot(hx(o) - hx(r), (hy(o) - hy(r)) * 1.6) < 42;
      if (!others.some(near)) return; let best = -1, bd = -1;
      for (let j = 0; j < W * H; j++) { if (!land[j] || reg[j] !== r.k || comp[j] !== main) continue; const x = j % W, y = (j / W) | 0;
        if (others.some(o => Math.hypot(hx(o) - x, (hy(o) - y) * 1.6) < 42)) continue; if (deep[j] > bd) { bd = deep[j]; best = j; } }
      if (best >= 0 && bd >= 4) r.heart = best; }); }
  const BI = regs.map(r => r.biome);

  // ---------- colours ----------
  const C = { deep: '#2457C2', sea: '#2F6FD6', shallow: '#4E8EE6', reef: '#79AEF0', foam: '#E6F0FF', sand: '#E8D39A', sand2: '#DCC283', border: '#2A2418' };
  const GROUND = { // [base, grain] per biome
    paddy: ['#9BD167', '#8BC45A'], meadow: ['#8ACB6B', '#7DBF5F'], hills: ['#72B65C', '#66A951'], mountain: ['#9DAE7E', '#90A172'], forest: ['#3F8F4B', '#388343'],
    savanna: ['#D2C46A', '#C6B75E'], jungle: ['#2F8B52', '#2A7E4A'], snow: ['#F1F6FB', '#E2EBF4'], pine: ['#5A9470', '#518866'], desert: ['#EDCE8C', '#E3C17C'],
    swamp: ['#61814C', '#587645'], volcano: ['#6E615B', '#625651'], lakes: ['#7CC07A', '#6CB06B'] };

  // ---------- sprites (drawn on the 2x canvas): one character = one pixel, colours in INK ----------
  const INK = { K: '#1E4A2A', G: '#3E8E3E', L: '#6FBF55', T: '#7A5230', t: '#4F341E', D: '#1F5A3A', P: '#2F7A4C', p: '#4C9A62', S: '#FFFFFF',
    k: '#3D3F46', m: '#9A9DA4', n: '#73767E', s: '#F4F8FC', R: '#C8452F', r: '#8E2F20', W: '#F5EBD2', w: '#D9C7A0', d: '#6B4A2B', o: '#8CC4EE',
    H: '#E2B04A', h: '#A97A2A', M: '#E8336F', Y: '#FFC83D', O: '#F06A2A', B: '#1E5BD8', C: '#3FA04A', c: '#2E7A38', u: '#C49A52', F: '#E6F0FF', Q: '#FFFFFF' };
  const SP = {
    tree: ['...KKK...', '..KLLGK..', '.KLLGGGK.', 'KLLGGGGGK', 'KLGGGGGGK', 'KGGGGGGGK', '.KGGGGGK.', '..KKTKK..', '....T....', '...tTt...'],
    pine: ['...D...', '..DPD..', '..DpD..', '.DPPPD.', '..DPD..', '.DpPPD.', 'DPPPPPD', '.DPPPD.', 'DPpPPPD', 'DDDDDDD', '...t...', '...t...'],
    pineS: ['...D...', '..DSD..', '..DPD..', '.DSSPD.', '..DPD..', '.DSPPD.', 'DSSPPPD', '.DPPPD.', 'DSPPPPD', 'DDDDDDD', '...t...', '...t...'],
    palm: ['.GG...GG..', 'GLLG.GLLG.', 'L..GGG..L.', '...GTG....', '....T.....', '....T.....', '...T......', '...T......', '...T......', '..tTt.....'],
    cactus: ['...C...', '..CcC..', 'C.CcC..', 'C.CcC.C', 'CCCcC.C', '..CcCCC', '..CcC..', '..CcC..', '.ccccc.'],
    rock: ['..kkk..', '.kmmnk.', 'kmmmnnk', 'kmnnnnk', '.kkkkk.'],
    peak: ['.........k.........', '........ksk........', '.......kssnk.......', '......ksssnmk......', '.....kmsnsmmmk.....', '....kmmmnmmmnnk....',
      '...kmmmmmnmmmnnk...', '..kmmmmmmmnmmmnnk..', '.kmmmmmmmmmnmmmnnk.', 'kmmmmmmmmmmmnmmmnnk', 'kkkkkkkkkkkkkkkkkkk'],
    peakS: ['.........k.........', '........ksk........', '.......ksssk.......', '......kssssnk......', '.....ksssssnnk.....', '....kssmssssnnk....',
      '...kssmmmsssnnnk...', '..ksmmmmmmsmmnnnk..', '.kmmmmmmmmmnmmmnnk.', 'kmmmmmmmmmmmnmmmnnk', 'kkkkkkkkkkkkkkkkkkk'],
    house: ['.....r.....', '....rRr....', '...rRRRr...', '..rRRRRRr..', '.rRRRRRRRr.', 'rrrrrrrrrrr', '.WWWWWWWWw.', '.WooWWdWWw.', '.WooWWdWWw.', '.wwwwwdwww.'],
    hut: ['....h....', '...hHh...', '..hHHHh..', '.hHHHHHh.', 'hhhhhhhhh', '.WWWdWWw.', '.WWWdWWw.', '.T.....T.'],
    tent: ['.....k.....', '.....Y.....', '....MYM....', '...MYMYM...', '..MYMYMYM..', '.MYMYkYMYM.', 'MYMYMkMYMYM'],
    tower: ['...O...', '...k...', '..kBk..', '..BQB..', '..BQB..', '..BBB..', '.kBQBk.', '.BBQBB.', '.BBBBB.', 'kBBdBBk'],
    crane: ['YYYYYYYYYYYYY', 'Y.kY.....k...', 'YYYY.....k...', '.Y.......k...', '.Y......kkk..', '.Y......kQk..', '.Y...........', '.Y...........', '.Y...........', '.Y...........', 'kYk..........', 'kkk..........'],
    boat: ['.....k.....', '.....kQ....', '.....kQQ...', '.....kQQQ..', 'TTTTTTTTTTT', '.TtttttttT.', '..TTTTTTT..'],
    wave: ['.FF..', 'F..FF'],
    flowerR: ['.R.', 'RYR', '.R.', '.G.'], flowerY: ['.Y.', 'YOY', '.Y.', '.G.'], flowerW: ['.Q.', 'QYQ', '.Q.', '.G.'],
    bush: ['..KKK..', '.KLGGK.', 'KLGGGGK', 'KGGGGGK'],
    reed: ['T...T', 'G.T.G', 'G.G.G', '.GGG.', '..G..'],
    lava: ['.kkkkk.', 'kOYYOOk', 'kOOOYOk', '.kkkkk.'],
    cone: ['.......OYO.......', '......kOOOk......', '.....knOOOnk.....', '....knnkkknnk....', '...knnmnnnmnnk...', '..knnnnnmnnnnnk..', '.knnnmnnnnnnmnnk.', 'knnnnnnnnmnnnnnnk', 'kkkkkkkkkkkkkkkkk'],
    dune: ['....uuu....', '..uu...uu..', 'uu.......uu'],
    hill: ['....KKKKK....', '..KKLLLLGKK..', '.KLLLGGGGGGK.', 'KLGGGGGGGGGGK'],
    snowman: ['.kQk.', '.QQQ.', '..k..', '.QQQ.', 'QQQQQ', 'QQQQQ', '.QQQ.'],
    sign: ['kkkkkkk', 'kTTTTTk', 'kTQQQTk', 'kTTTQTk', 'kTTQTTk', 'kkkkkkk', '...t...', '...t...'],
  };

  // ---------- paint: terrain at 2 pixels per cell, then sprites at full detail ----------
  function paint(cv) {
    const S2 = 2, CW = W * S2, CH = H * S2; cv.width = CW; cv.height = CH;
    const g = cv.getContext('2d'), img = g.createImageData(CW, CH), px = img.data;
    const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], cache = {};
    const put = (X, Y, h) => { const c = cache[h] || (cache[h] = hex(h)), o = (Y * CW + X) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; };
    for (let Y = 0; Y < CH; Y++) for (let X = 0; X < CW; X++) {
      const x = X >> 1, y = Y >> 1, i = idx(x, y);
      if (!land[i]) { const d = seaDist[i]; let col = d <= 1 ? C.reef : d <= 4 ? C.shallow : d <= 11 ? C.sea : C.deep;
        if (d === 1 && hash(X, Y, 21) > .7) col = C.foam; put(X, Y, col); continue; }
      const b = BI[reg[i]], gr = GROUND[b];
      let col = hash(X >> 1, Y, 9) > .78 || fbm(X / 14, Y / 14, 55, 2) > .64 ? gr[1] : gr[0];
      if (b === 'paddy') { const row = Math.floor(Y / 7); col = Y % 7 === 0 ? '#C9B67A' : (Math.floor((X + row * 9) / 22) % 2 ? '#9BD167' : '#B2DE7C'); }
      if (b === 'volcano' && fbm(X / 10, Y / 10, 66, 2) > .62) col = '#584C47';
      if (inland[i] <= 1) col = b === 'snow' ? '#D6E5F1' : b === 'swamp' ? '#8A7A55' : hash(X, Y, 4) > .5 ? C.sand : C.sand2;
      put(X, Y, col);
    }
    // borders between lands: a dotted dark line on the shared edge
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = idx(x, y); if (!land[i]) continue;
      if (x + 1 < W && land[i + 1] && reg[i + 1] !== reg[i]) for (let k = 0; k < 2; k++) if ((y * 2 + k) % 4 < 3) put(x * 2 + 1, y * 2 + k, C.border);
      if (y + 1 < H && land[i + W] && reg[i + W] !== reg[i]) for (let k = 0; k < 2; k++) if ((x * 2 + k) % 4 < 3) put(x * 2 + k, y * 2 + 1, C.border); }
    g.putImageData(img, 0, 0);

    const R = rndAt(77);
    const sprite = (name, X, Y) => { const s = SP[name], h = s.length, w = s[0].length;
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const ch = s[r][c]; if (ch === '.') continue; g.fillStyle = INK[ch]; g.fillRect(X - (w >> 1) + c, Y - h + 1 + r, 1, 1); } };
    const ok = (x, y, m) => { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false; const i = idx(x, y); return land[i] && deep[i] >= m && inland[i] >= 2; };

    // lakes and ponds, Puna's river (cells → 2x)
    const water = (x, y, col = C.shallow) => { g.fillStyle = col; g.fillRect(x * 2, y * 2, 2, 2); };
    regs.forEach(r => {
      if (r.biome === 'swamp') for (let k = 0, t = 0; k < 8 && t < 400; t++) { const i = r.heart + Math.floor((R() - .5) * 40) + W * Math.floor((R() - .5) * 26); if (i < 0 || i >= W * H || reg[i] !== r.k || deep[i] < 4) continue;
        const cx = i % W, cy = (i / W) | 0, rx = 2 + Math.floor(R() * 3), ry = 1 + Math.floor(R() * 2);
        for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) <= 1 + hash(cx + xx, cy + yy, 3) * .4) water(cx + xx, cy + yy); k++; }
    });
    const P = regs.find(r => r.app === 'puna');
    if (P) { let x = P.heart % W, y = (P.heart / W) | 0, steps = 0; const spring = [x, y];
      while (land[idx(x, y)] && steps++ < 400) { water(x, y, C.sea);
        let best = null, bv = 1e9; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + ox, ny = y + oy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const v = inland[idx(nx, ny)] + (noise(nx / 5, ny / 5, 12) - .5) * 2.2; if (v < bv) { bv = v; best = [nx, ny]; } }
        if (!best) break; [x, y] = best; }
      g.fillStyle = C.foam; g.fillRect(spring[0] * 2 - 2, spring[1] * 2 - 1, 6, 2); }

    // scenery: a jittered grid inside each land (gap in cells)
    const KIT = {
      paddy: { gap: 12, items: [['tree', .35], ['hut', .06]] },
      meadow: { gap: 6, items: [['flowerR', .22], ['flowerY', .22], ['flowerW', .14], ['bush', .2], ['tree', .12]] },
      hills: { gap: 9, items: [['hill', .5], ['tree', .3], ['bush', .15]] },
      mountain: { gap: 10, items: [['peak', .75], ['rock', .2]] },
      forest: { gap: 6, items: [['tree', .9], ['bush', .1]] },
      savanna: { gap: 10, items: [['tree', .2], ['bush', .45], ['rock', .15]] },
      jungle: { gap: 7, items: [['palm', .5], ['tree', .45], ['bush', .05]] },
      snow: { gap: 10, items: [['peakS', .3], ['pineS', .55], ['snowman', .03]] },
      pine: { gap: 6, items: [['pine', .88], ['rock', .08]] },
      desert: { gap: 11, items: [['dune', .55], ['cactus', .3], ['rock', .1]] },
      swamp: { gap: 7, items: [['reed', .55], ['tree', .25], ['bush', .2]] },
      volcano: { gap: 10, items: [['rock', .55], ['lava', .2]] },
    };
    const items = [];
    for (const r of regs) { const kit = KIT[r.biome], gap = kit.gap, hx = r.heart % W, hy = (r.heart / W) | 0;
      for (let y = gap; y < H; y += gap) for (let x = (y / gap) % 2 ? gap >> 1 : 0; x < W; x += gap) {
        const jx = x + Math.floor((R() - .5) * gap * .8), jy = y + Math.floor((R() - .5) * gap * .8);
        if (!ok(jx, jy, 3) || reg[idx(jx, jy)] !== r.k) continue;
        if (Math.abs(jx - hx) < 22 && jy > hy - 16 && jy < hy + 8) continue; // room for the flag
        let p = R(), pick = null; for (const [n, w] of kit.items) { if (p < w) { pick = n; break; } p -= w; } if (!pick) continue;
        items.push([pick, jx * 2 + 1, jy * 2 + 1]); } }
    for (const r of regs) { const hx = r.heart % W, hy = (r.heart / W) | 0, X = hx * 2, Y = hy * 2;
      if (r.biome === 'volcano') items.push(['cone', X + 26, Y + 6]);
      if (r.app && r.app !== 'soon') { const home = { paddy: 'hut', meadow: 'tent', forest: 'hut', savanna: 'hut' }[r.biome] || 'house';
        items.push([home, X - 30, Y - 4], [home, X + 32, Y - 2]); }
      if (r.app === 'soon' || (APPS[r.app] && APPS[r.app].building)) items.push(['crane', X + 30, Y - 2]);
      if (!r.app) items.push(['sign', X, Y + 2]); }
    for (let k = 0; k < 70; k++) { const x = Math.floor(R() * W), y = Math.floor(R() * H); const i = idx(x, y); if (!land[i] && seaDist[i] > 4 && y > 4) items.push([k % 14 === 0 ? 'boat' : 'wave', x * 2, y * 2]); }
    items.sort((a, b) => a[2] - b[2]).forEach(([n, X, Y]) => sprite(n, X, Y));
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
