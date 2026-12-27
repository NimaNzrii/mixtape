// SCHOOL RUSH — 2.5D school-corridor stage, neon note highway and rhythm HUD.
// Canvas 2D only, so the same code runs in the browser and in @napi-rs/canvas.
export function design(g, notes, canvas) {
  const W = 1080, H = 1920;
  const P = '#ff2f8e', CY = '#37f0ff', MINT = '#72f7c6', WHT = '#fff9ff',
    INK = '#0b0820', VIO = '#9a7bff', SKIN = '#ffd8c2';
  const laneCol = [P, CY, P], wideCol = CY;
  const VPY = 430, NEARY = 1700, REC_Y = 1000;

  // ---------- primitives ----------
  const rr = (c, x, y, w, h, r) => {
    g.fillStyle = c; g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r);
    else {
      const q = Math.min(r, w / 2, h / 2);
      g.moveTo(x + q, y); g.lineTo(x + w - q, y); g.quadraticCurveTo(x + w, y, x + w, y + q);
      g.lineTo(x + w, y + h - q); g.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
      g.lineTo(x + q, y + h); g.quadraticCurveTo(x, y + h, x, y + h - q);
      g.lineTo(x, y + q); g.quadraticCurveTo(x, y, x + q, y);
    }
    g.fill();
  };
  const poly = (c, ...a) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 2) i ? g.lineTo(a[i], a[i + 1]) : g.moveTo(a[i], a[i + 1]); g.closePath(); g.fill() };
  const rect = (c, ...a) => { g.fillStyle = c; g.fillRect(...a) };
  const oval = (c, x, y, w, h) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill() };
  const line = (c, w, ...a) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < a.length; i += 2) i ? g.lineTo(a[i], a[i + 1]) : g.moveTo(a[i], a[i + 1]); g.stroke() };
  const grad = (y0, y1, stops) => { const a = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => a.addColorStop(o, c)); return a };
  const hgrad = (x0, x1, stops) => { const a = g.createLinearGradient(x0, 0, x1, 0); stops.forEach(([o, c]) => a.addColorStop(o, c)); return a };
  const glow = (c, r) => { g.shadowColor = c; g.shadowBlur = r };
  const noGlow = () => { g.shadowBlur = 0; g.shadowColor = 'transparent' };
  function text(t, x, y, size, c = WHT, italic = false, align = 'center') {
    g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = c;
    g.font = 'bold ' + size + 'px "DejaVu Sans", "Segoe UI", sans-serif';
    g.save(); g.translate(x, y); if (italic) g.transform(1, 0, -.19, 1, 0, 0); g.fillText(t, 0, 0); g.restore();
  }
  function spaced(t, x, y, size, c, gap) {
    g.font = 'bold ' + size + 'px "DejaVu Sans", "Segoe UI", sans-serif';
    let w = 0; const ws = [];
    for (const ch of t) { const cw = g.measureText(ch).width; ws.push(cw); w += cw + gap; }
    w -= gap;
    let cx = x - w / 2 - Math.tan(.19) * (size * .35);
    for (let i = 0; i < ws.length; i++) { text(t[i], cx + ws[i] / 2, y, size, c, true); cx += ws[i] + gap; }
  }
  // vector arrow: dir 0=left 1=down 2=right, centred on (x,y)
  function arrow(x, y, s, dir, c) {
    g.fillStyle = c; g.beginPath();
    if (dir === 2) { g.moveTo(x + s, y); g.lineTo(x - s * .55, y - s); g.lineTo(x - s * .55, y + s); }
    else if (dir === 1) { g.moveTo(x, y + s); g.lineTo(x - s, y - s * .65); g.lineTo(x + s, y - s * .65); }
    else { g.moveTo(x - s, y); g.lineTo(x + s * .55, y - s); g.lineTo(x + s * .55, y + s); }
    g.closePath(); g.fill();
  }
  function sparkle(x, y, r) {
    g.fillStyle = '#ffffff'; g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x + r * .22, y - r * .22, x + r, y);
    g.quadraticCurveTo(x + r * .22, y + r * .22, x, y + r);
    g.quadraticCurveTo(x - r * .22, y + r * .22, x - r, y);
    g.quadraticCurveTo(x - r * .22, y - r * .22, x, y - r); g.fill();
  }

  // ---------- perspective ----------
  const phw = q => 26 + 520 * Math.pow(q, 1.35);
  const depth = y => Math.pow(Math.max(0, (y - VPY) / (NEARY - VPY)), 1 / 1.5);
  const laneX = (lane, y) => 540 + (lane - 1) * phw(depth(y)) * 2 / 3;
  const recHalf = phw(depth(REC_Y)), laneSpan = recHalf * 2 / 3;

  // ---------- mascot (chibi head over the logo) ----------
  function mascot(cx, cy, s) {
    g.save(); g.translate(cx, cy); g.scale(s, s);
    // ponytail sweeping up-left (single tapered mass, mint tip)
    g.fillStyle = '#241b2e'; g.beginPath();
    g.moveTo(-26, -34);
    g.bezierCurveTo(-110, -74, -190, -66, -252, -100);
    g.bezierCurveTo(-244, -70, -206, -46, -166, -30);
    g.bezierCurveTo(-120, -12, -70, 6, -26, 8);
    g.closePath(); g.fill();
    g.fillStyle = '#7ef7cf'; g.beginPath();
    g.ellipse(-246, -94, 20, 8, -.42, 0, 7); g.fill();
    g.fillStyle = '#5fe8c0'; g.beginPath(); g.ellipse(-98, -42, 17, 13, 0, 0, 7); g.fill();
    // back hair + face
    oval('#2f2435', 6, 6, 116, 110);
    oval(SKIN, 8, 20, 90, 86);
    oval('#ffe6d6', 8, 34, 78, 78);
    // bangs
    poly('#2f2435', -78, -26, 92, -36, 104, 8, 74, -4, 52, 18, 22, -8, -4, 16, -34, -6, -62, 12);
    oval('#2f2435', -52, 4, 24, 30); oval('#2f2435', 72, 2, 28, 32);
    // eyes with glasses
    oval('#1d2740', -26, 34, 20, 24); oval('#1d2740', 42, 34, 20, 24);
    oval('#3fa9e8', -26, 38, 14, 16); oval('#3fa9e8', 42, 38, 14, 16);
    oval(WHT, -31, 30, 5, 6); oval(WHT, 37, 30, 5, 6);
    g.strokeStyle = '#d8343f'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(-26, 34, 23, 25, 0, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(42, 34, 23, 25, 0, 0, 7); g.stroke();
    line('#d8343f', 3, -3, 30, 19, 30);
    // mouth, blush
    g.fillStyle = '#a4425c'; g.beginPath(); g.ellipse(8, 66, 14, 9, 0, 0, 7); g.fill();
    oval('#ff9db8', -54, 56, 15, 7); oval('#ff9db8', 70, 56, 15, 7);
    // shoulders, mint trim, headphones on neck
    g.fillStyle = '#d6cde6';
    g.beginPath(); g.moveTo(-74, 128); g.quadraticCurveTo(-56, 96, 4, 92);
    g.quadraticCurveTo(64, 96, 82, 128); g.quadraticCurveTo(4, 146, -74, 128); g.fill();
    line(MINT, 5, -62, 122, 4, 96, 70, 122);
    oval('#bdb4cc', -50, 108, 22, 25); oval('#e4ddf0', -52, 106, 15, 18);
    oval('#bdb4cc', 60, 108, 22, 25); oval('#e4ddf0', 58, 106, 15, 18);
    // rim light: magenta from the left wall, cyan from the windows
    g.strokeStyle = '#ff6fb9cc'; g.lineWidth = 5; g.beginPath();
    g.ellipse(6, 6, 118, 112, 0, Math.PI * .55, Math.PI * 1.45); g.stroke();
    g.strokeStyle = '#5df3ffcc'; g.beginPath();
    g.ellipse(6, 6, 118, 112, 0, -Math.PI * .45, Math.PI * .45); g.stroke();
    g.restore();
  }

  // ---------- corridor backdrop ----------
  function corridor() {
    rect(grad(0, H, [[0, '#100c28'], [.28, '#241a4e'], [.5, '#33215c'], [.78, '#1b1237'], [1, '#0e0a20']]), 0, 0, W, H);

    // ceiling wedge + panels
    poly(hgrad(0, W, [[0, '#181240'], [.5, '#2b1f5e'], [1, '#181240']]), 0, 0, W, 0, 664, 430, 416, 430);
    for (let i = 0; i <= 6; i++) {
      const a = 416 * (i / 6);
      line('#4b3a8f44', 3, a, 0, 540 + (a - 540) * .16, 430);
      line('#4b3a8f33', 2, a, 0, W - a, 0);
    }
    for (let j = 1; j <= 6; j++) {
      const y = 430 * Math.pow(j / 6, 1.6), hw = 470 * Math.pow(j / 6, 1.1);
      line('#3d2f7a55', 3, 540 - hw, y, 540 + hw, y);
    }

    // left wall with panels and a magenta door light
    poly(hgrad(0, 460, [[0, '#241b4c'], [1, '#33255e']]), 0, 0, 416, 430, 430, 1460, 0, H);
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4, t1 = (k + 1) / 4;
      const x0 = 420 * t0, x1 = 420 * t1, y0 = 430 - 400 * (1 - t0), y1 = 430 - 400 * (1 - t1);
      poly('#2e2157', x0 + 6, y0 + 20, x1 - 10, y1 + 26, x1 - 10, 1400 - 60 * (1 - t1), x0 + 6, 1400 - 60 * (1 - t0));
      poly('#3d2c74', x0 + 16, y0 + 40, x1 - 22, y1 + 46, x1 - 22, 1350 - 60 * (1 - t1), x0 + 16, 1350 - 60 * (1 - t0));
    }
    glow('#ff5aa8', 40); rect('#ff7fbf55', 18, 620, 30, 520); noGlow();

    // right wall: bright windows receding
    poly(hgrad(620, W, [[0, '#30235c'], [1, '#241a4a']]), 664, 430, W, 0, W, H, 650, 1460);
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4, t1 = (k + 1) / 4;
      const xa = 1080 - 430 * (1 - t0), xb = 1080 - 430 * (1 - t1);
      const ya = 560 + 30 * (1 - t0) * 1.6, yb = 560 + 30 * (1 - t1) * 1.6;
      g.globalAlpha = .55 + .35 * (1 - t0);
      poly(grad(ya, 1400, [[0, '#ffd9ec'], [.45, '#ffb6da'], [1, '#c96ba8']]), xa + 14, ya + 20, xb - 26, yb + 30, xb - 26, 1320 - 40 * (1 - t1), xa + 14, 1320 - 40 * (1 - t0));
      g.globalAlpha = 1;
      line('#231847', 12, xb - 26, yb + 24, xb - 26, 1320 - 40 * (1 - t1));
      g.globalAlpha = .35;
      poly('#ffffffcc', xa + 22, ya + 52, xb - 34, yb + 58, xb - 34, 900, xa + 22, 900);
      g.globalAlpha = 1;
    }
    glow('#ffb7dd', 90); rect('#ffc7e640', 980, 0, 120, 1460); noGlow();

    // floor + reflections
    poly(grad(1400, H, [[0, '#3a2a63'], [.35, '#241846'], [1, '#0d0a20']]), 430, 1460, 650, 1460, 1080, H, 0, H);
    for (let j = -6; j <= 6; j++) line('#8f6bd43a', 2, 540 + j * 26, 1460, 540 + j * 180, H);
    glow('#ff5aa8', 70); rect('#ff5aa866', 0, 1650, 340, 12); noGlow();
    glow('#43e7ff', 70); rect('#43e7ff77', 720, 1690, 360, 10); noGlow();

    // bokeh + blossoms
    for (let i = 0; i < 54; i++) {
      const x = (i * 397 + 91) % 1080, y = (i * 673 + 140) % 1920, r = 3 + (i % 5) * 3;
      oval(i % 3 ? '#ff9acb3a' : '#8ff0ff30', x, y, r, r);
    }
    [[120, 380, 16], [960, 300, 13], [1010, 760, 22], [70, 980, 18], [905, 1250, 26], [180, 640, 12], [1040, 540, 10]]
      .forEach(([x, y, r], i) => {
        g.save(); g.translate(x, y); g.rotate(i * .7); g.fillStyle = i % 2 ? '#ffb2d4b0' : '#ff8fc4a8';
        g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r, -r * .3, 0, r); g.quadraticCurveTo(-r, -r * .3, 0, -r); g.fill(); g.restore();
      });
    g.globalAlpha = .45; text('♪', 914, 1006, 76, '#8fe9ff'); g.globalAlpha = .34; text('♪', 148, 706, 60, P); g.globalAlpha = 1;
  }

  // ---------- note highway ----------
  const BOT = 1780;
  function highway() {
    poly(grad(VPY, BOT, [[0, '#1d1540'], [.35, '#251b4a'], [.72, '#171029'], [1, '#120c22']]),
      540 - phw(0) - 22, VPY, 540 + phw(0) + 22, VPY, 540 + phw(1) + 40, BOT, 540 - phw(1) - 40, BOT);
    for (const l of [-1, 1]) line('#4d3b8a66', 3, laneX(l, VPY), VPY, laneX(l, BOT), BOT);
    line('#4d3b8a44', 2, 540, VPY, 540, BOT);
    for (let j = 1; j <= 26; j++) {
      const q = j / 26, y = VPY + (BOT - VPY) * Math.pow(q, 1.5);
      line('#7a63c630', 2, 540 - phw(q), y, 540 + phw(q), y);
    }
    for (const [l, c] of [[-1, P], [1, CY]]) {
      glow(c, 36);
      poly(c + '30', laneX(l, VPY) - 7, VPY, laneX(l, VPY) + 7, VPY, laneX(l, BOT) + 26, BOT, laneX(l, BOT) - 26, BOT);
      line(c, 5, laneX(l, VPY), VPY, laneX(l, BOT), BOT);
      noGlow();
    }
    glow('#ffffff', 26); rect('#ffffff14', 540 - phw(depth(REC_Y)), REC_Y - 5, phw(depth(REC_Y)) * 2, 10); noGlow();
  }

  // ---------- receptors ----------
  const pillX = [540 - laneSpan, 540, 540 + laneSpan];
  const pillCol = [P, VIO, CY];
  const pillTxt = ['LEFT', 'DOWN', 'RIGHT'];
  const pillW = Math.min(232, laneSpan * .94), pillH = Math.min(86, pillW * .40);
  function receptors() {
    for (let i = 0; i < 3; i++) {
      const x = pillX[i], c = pillCol[i], hw2 = pillW / 2;
      glow(c, 28); rr('#1b1136ee', x - hw2, REC_Y - pillH / 2, pillW, pillH, pillH / 2); noGlow();
      g.strokeStyle = c; g.lineWidth = 3; g.beginPath();
      if (g.roundRect) g.roundRect(x - hw2, REC_Y - pillH / 2, pillW, pillH, pillH / 2); else g.rect(x - hw2, REC_Y - pillH / 2, pillW, pillH);
      g.stroke();
      arrow(x - hw2 * .58, REC_Y, pillH * .18, i, c);
      sp2(pillTxt[i], x + hw2 * .12, REC_Y + pillH * .14, pillH * .38, WHT, 2);
    }
  }
  function sp2(t, x, y, size, c, gap) { // bold italic, letter-spaced, optically centred
    g.font = 'bold ' + size + 'px "DejaVu Sans", "Segoe UI", sans-serif';
    let w = 0; const ws = [];
    for (const ch of t) { const cw = g.measureText(ch).width; ws.push(cw); w += cw + gap; }
    w -= gap;
    let cx = x - w / 2;
    for (let i = 0; i < ws.length; i++) { text(t[i], cx + ws[i] / 2, y, size, c, true); cx += ws[i] + gap; }
  }

  // ---------- header ----------
  function header() {
    rect(grad(0, 640, [[0, '#0b0820f4'], [.45, '#0b0820d8'], [.75, '#0b082094'], [1, '#0b082000']]), 0, 0, W, 640);
    glow('#0b0820', 26); oval('#0b0820cc', 566, 168, 104, 106); noGlow();
    mascot(566, 122, .98);
    glow('#37f0ff', 22); line('#5ef0ffaa', 3, 618, 116, 634, 158); line(MINT, 3, 604, 196, 622, 214); noGlow();
    sparkle(238, 292, 21); sparkle(844, 286, 16);
    g.save();
    const a = 'SCHOOL', b = ' RUSH';
    g.font = 'bold 96px "DejaVu Sans", sans-serif'; g.textAlign = 'left';
    const wa = g.measureText(a).width, wb = g.measureText(b).width;
    g.translate(540 - (wa + wb) / 2 - 8, 332); g.transform(1, 0, -.19, 1, 0, 0);
    g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#150c2e';
    g.strokeText(a + b, 0, 0);
    g.lineWidth = 5; g.strokeStyle = '#2a1758'; g.strokeText(a + b, 0, 0);
    g.fillStyle = WHT; g.fillText(a, 0, 0);
    g.fillStyle = MINT; g.fillText(b, wa, 0);
    g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.fillText(a, 0, -3); g.fillText(b, wa, -3); g.globalAlpha = 1;
    g.restore();
    spaced('PUSH-UP BEAT   ·   LEVEL 3   ·   tap · wide · hold', 540, 394, 25, '#efe7ff', 1);
    rr('#120c26f2', 88, 422, 904, 12, 6);
    for (let i = 1; i < 8; i++) line('#ffffff18', 1, 88 + 904 * i / 8, 424, 88 + 904 * i / 8, 432);
    g.strokeStyle = '#7b64c455'; g.lineWidth = 1.5; g.beginPath();
    if (g.roundRect) g.roundRect(88, 422, 904, 12, 6); else g.rect(88, 422, 904, 12);
    g.stroke();
  }
  function progress(f) {
    const w = 904 * Math.min(1, f / 1799);
    if (w > 3) {
      glow('#ff2f8e', 14);
      rr(hgrad(88, 88 + Math.max(w, 60), [[0, P], [.55, VIO], [1, CY]]), 90, 424, Math.max(4, w - 4), 8, 4);
      noGlow(); oval('#ffffff', 88 + w, 428, 6, 9);
    }
  }
  function moves(n) {
    g.font = 'bold 30px "DejaVu Sans", sans-serif';
    const num = n + '/' + notes.length;
    const wn = g.measureText(num).width, wl = g.measureText('MOVES ').width;
    const x = 992 - wn - wl;
    rr('#0b0820b8', x - 16, 450, wn + wl + 30, 40, 20);
    text('MOVES ', x, 479, 26, '#efe6ff', false, 'left');
    text(num, x + wl, 479, 26, MINT, false, 'left');
  }

  // ---------- footer ----------
  function footer() {
    rr('#180f2ee0', 216, 1800, 648, 86, 43);
    g.strokeStyle = '#e5dcff8c'; g.lineWidth = 2; g.beginPath();
    if (g.roundRect) g.roundRect(216, 1800, 648, 86, 43); else g.rect(216, 1800, 648, 86);
    g.stroke();
    const lx = 352, ly = 1843;
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(lx + 15, ly - 8, 11, Math.PI, 0); g.stroke();
    rr('#ffffff', lx, ly - 9, 30, 26, 6);
    text('Release to lock 2x speed', 610, 1857, 30, '#ffffff');
  }

  // ---------- static bake ----------
  corridor();
  highway();
  header();
  // fine grain + faint scanlines so the layers read as one image
  const nseed = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 9000; i++) {
    g.globalAlpha = .02 + .05 * nseed(i);
    rect(i % 3 ? '#ffffff' : '#ff9ecb', nseed(i + 1) * W, nseed(i + 2) * H, 1.6, 1.6);
  }
  g.globalAlpha = .05;
  for (let y = 0; y < H; y += 4) rect('#000000', 0, y, W, 1);
  g.globalAlpha = 1;
  const bg = canvas(); bg.getContext('2d').drawImage(g.canvas, 0, 0);

  // ---------- per-frame ----------
  return function draw(f, actor) {
    g.drawImage(bg, 0, 0);
    receptors();

    const hits = notes.filter(n => n.frame <= f), n = hits.at(-1);
    const delta = n ? f - n.frame : 999, flash = Math.max(0, 1 - delta / 20);
    const hold = n && n.hold && delta < n.hold;

    // ---- notes ----
    for (const m of notes) {
      const pass = 1 - (m.frame - f) / 114;
      if (pass < 0 || m.frame + m.hold < f) continue;
      const p = Math.min(1, Math.pow(pass, 2.2));
      const wide = m.lane === 3, col = wide ? wideCol : laneCol[m.lane];
      const y = 500 + (REC_Y - 500) * p;
      const half = phw(depth(y)), laneW = half * 2 / 3;
      const nw = wide ? half * 1.5 : laneW * .68;
      const nh = wide ? Math.max(15, nw * .15) : Math.max(20, nw * .40);
      const x = wide ? 540 : laneX(m.lane, y);

      if (m.hold) {
        const p2 = Math.max(0, Math.min(1, Math.pow(1 - (m.frame + m.hold - f) / 114, 2.2)));
        const y2 = 500 + (REC_Y - 500) * p2;
        if (y - y2 > 6) {
          glow(col, 24); g.globalAlpha = .9;
          rr(col, x - nw / 2, y2, nw, y - y2, nw * .3);
          noGlow(); g.globalAlpha = 1;
          rr('#ffffff44', x - nw * .16, y2 + 8, nw * .32, Math.max(4, y - y2 - 16), nw * .16);
        }
      }
      rr('#0d071ccc', x - nw / 2 - 3, y - nh / 2 - 3, nw + 6, nh + 6, Math.min(nh / 2, 22) + 3);
      glow(col, 28);
      rr(col, x - nw / 2, y - nh / 2, nw, nh, Math.min(nh / 2, 22));
      noGlow();
      rr('#ffffff5c', x - nw / 2 + 7, y - nh / 2 + 4, nw - 14, Math.max(3, nh * .2), 6);
      if (wide) {
        const ch = Math.max(9, nh * .5);
        for (const dy of [-1, 1]) {
          line('#ffffffdd', Math.max(3, nh * .10), x - ch * 1.6, y + dy * ch * .5, x, y + dy * ch * .5 + ch, x + ch * 1.6, y + dy * ch * .5);
        }
        oval('#ffffff', x - ch * 3.9, y, ch, ch); oval(col, x - ch * 3.9, y, ch * .5, ch * .5);
      } else if (nh > 26) arrow(x, y, nh * .26, m.lane, '#140d28');
    }

    // ---- judgement ----
    if (flash || hold) {
      const c = n.lane === 3 ? wideCol : laneCol[n.lane];
      g.globalAlpha = hold ? .95 : flash;
      glow(c, 18);
      text(hold ? 'HOLD' : n.lane === 3 ? 'WIDE!' : 'PERFECT', 540, REC_Y - 78, 38, c, true);
      noGlow(); g.globalAlpha = 1;
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4, r = 80 + (1 - flash) * 150;
        line(c + 'aa', 4, 540 + r * Math.cos(a), REC_Y + r * .3 * Math.sin(a), 540 + (r + 26) * Math.cos(a), REC_Y + (r + 26) * .3 * Math.sin(a));
      }
    }

    // ---- drifting petals ----
    for (let i = 0; i < 54; i++) {
      const x = (i * 341.8 + 27 * Math.sin(i + f / 71)) % 1080, y = 1810 - (i * 193 + f * (.65 + i % 3)) % 1450;
      if (Math.abs(x - 540) > 300 && (y < 900 || y > 1120)) rect(i % 2 ? '#ffffff90' : '#ffaddeb0', x, y, i % 5 + 1, i % 5 + 1);
    }

    // ---- actor ----
    g.save(); g.translate(0, 1746); g.scale(1, -.38); g.globalAlpha = .16; g.drawImage(actor, 0, -728); g.restore();
    glow('#43e7ff', 70); oval('#43e7ff3a', 540, 1742, 340, 24); noGlow();
    g.drawImage(actor, 0, 1040);

    footer();
    progress(f);
    moves(hits.length);
  };
}
