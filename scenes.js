const tau = Math.PI * 2;
const day = { ink: '#121315', white: '#fff', blue: '#244bfa' };
const night = { ink: '#f1f2f5', white: '#101114', blue: '#7696ff' };
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.max(0, Math.min(t, 1)) * Math.PI),
  p = (t, start, end) => ease((t - start) / (end - start)),
  lerp = (u, v, t) => u + (v - u) * t;
function rect(x, a, b, w, h, c) {
  x.fillStyle = c;
  x.fillRect(Math.round(a), Math.round(b), w, h);
}
function poly(x, pts, color) {
  x.fillStyle = color;
  x.beginPath();
  for (let [u, v] of pts) x.lineTo(u, v);
  x.closePath();
  x.fill();
}
function line(x, u, v, a, b, w, c) {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.beginPath();
  x.moveTo(u, v);
  x.lineTo(a, b);
  x.stroke();
}
function dot(x, u, v, r, c) {
  x.fillStyle = c;
  x.beginPath();
  x.arc(u, v, r, 0, tau);
  x.fill();
}
const machine = [
  '      BBB                  ',
  '     BBBBB                 ',
  '     KWWKK                 ',
  '      KWW                  ',
  '     KKKK    KKKKKKKKKK    ',
  '     KBBKK   KWWWWWWWWK    ',
  '     KBB KBK KWWWWWWWWK    ',
  '    KKBB  KK KWWWWWWWWK    ',
  '    KKKKKK K KWWWWWWWWK    ',
  '    KBKKKKKKKKBBBBBBBBK    ',
  '    KBBBBBBBBBBBBBBBBBK    ',
  '    KWWWWWWWWWWWWWWWWWK    ',
  '  KKWWKKKKWWWWWWWKKKKWK    ',
  '  KKKKKKKKKKKKKKKKKKKKK    ',
  ' KK  KKWKK      KKWKK KKK  ',
  'KKK   KKK        KKK   KK  ',
];
const zamboni = (x, w, h, time, { ink, white, blue }) => {
  let phase = (time / 5.9 + 0.34) % 2,
    s = phase % 1,
    fwd = phase < 1,
    dir = fwd ? 1 : -1,
    u =
      s < 0.14
        ? 0.08 * ease(s / 0.14)
        : s > 0.86
          ? 0.92 + 0.08 * ease((s - 0.86) / 0.14)
          : 0.08 + (0.84 * (s - 0.14)) / 0.72;
  let center = (fwd ? u : 1 - u) * (w - 82) + 41,
    y = h - 2;
  let speed = 2.4,
    tip = center + dir * 24;
  for (let i = 0; i < w; i += 3) {
    let ahead = (i - tip) * dir,
      t = ease(Math.max(0, (-ahead - 60) / 290)),
      z = ahead > 0 ? 1 : t * 0.97;
    let shape = 1.7 + Math.sin(i * 0.16) + Math.cos(i * 0.45);
    let r = shape * z;
    if (r > 0.55) rect(x, i, y - r, 3, Math.ceil(r), '#c5d4ef');
    if (i % 15 === 0 && z > 0.4) rect(x, i, y - 5.2 * z, 1.7, 1.7, '#aabfe7');
  }
  x.save();
  x.translate(Math.round(center), y);
  x.scale(dir * speed, speed);
  x.translate(-13, -16);
  machine.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== ' ') rect(x, i, j, 1.04, 1.04, { K: ink, B: blue, W: white }[ch]);
    }),
  );
  let pulse = (time * 2.1) % 1;
  rect(x, 20, 3, 2, 1, pulse < 0.37 ? '#ff8a0e' : ink);
  if (pulse < 0.37) {
    rect(x, 20, 1, 1, 1, '#fe9121');
    rect(x, 23, 2, 1, 1, '#fe9121');
    rect(x, 18, 2, 1, 1, '#fe9121');
  }
  for (let i = 0; i < 7; i++) {
    let t = (time * 2.45 + i / 7) % 1;
    x.globalAlpha = 1 - t;
    rect(
      x,
      24 + 6 * t,
      15 - 5 * Math.sin(t * 3.14) * (0.5 + i * 0.08),
      1,
      1,
      i % 2 ? blue : '#91b2ee',
    );
  }
  x.restore();
};
const paperPlane = (x, w, h, time, { ink, white, blue }) => {
  let span = Math.max(0, w - 27),
    speed = 7.6;
  const path = (q) => {
    let t = q * tau;
    let xx = w / 2 + span * 0.48 * Math.sin(t),
      yy = h * 0.5 + Math.sin(t * 2) * h * 0.215;
    return [xx, yy];
  };
  let q = (time / speed + 0.039) % 1;
  x.save();
  x.beginPath();
  for (let i = 0; i <= 140; i++) {
    let a = q - 0.33 + (i * 0.33) / 140,
      b = path(a);
    if (i % 4 === 0) x.moveTo(...b);
    else if (i % 4 <= 2) x.lineTo(...b);
  }
  x.setLineDash([3.1, 5.6]);
  x.strokeStyle = '#999faf';
  x.lineWidth = 1.25;
  x.stroke();
  x.setLineDash([]);
  let [a, b] = path(q),
    [A, B] = path(q + 0.0002);
  x.translate(a, b);
  x.rotate(Math.atan2(B - b, A - a));
  let sc = w < 170 ? 0.51 : 0.57;
  x.scale(sc, sc);
  poly(
    x,
    [
      [-19, -12],
      [20, 0],
      [-19, 12],
      [-11, 0],
    ],
    ink,
  );
  poly(
    x,
    [
      [-16, -10],
      [16, 0],
      [-10, -0.8],
    ],
    white,
  );
  poly(
    x,
    [
      [-16, 10],
      [16, 0.5],
      [-10, 0.3],
    ],
    blue,
  );
  poly(
    x,
    [
      [-10, 0.1],
      [-13, 5.5],
      [16, 0],
    ],
    '#0e1e72',
  );
  x.restore();
};
const assembly = (x, w, h, time, { ink, white, blue }) => {
  x.save();
  x.translate(w / 2, h - 1);
  let scale = Math.min(0.96, (h - 2) / 118, w / 320);
  x.scale(scale, scale);
  x.translate(-160, 0);
  let t = (time + 0.92) % 7.5,
    k = Math.floor(t / 2.5),
    a = t % 2.5,
    target = 223 + k * 24;
  let hold = p(a, 0.41, 1.38) - p(a, 1.75, 2.49);
  let X = lerp(77, target, hold),
    Y =
      -59 +
      26 * (1 - p(a, 0.25, 0.62)) +
      26 * (p(a, 1.15, 1.5) - p(a, 1.62, 1.97)) +
      26 * p(a, 2.2, 2.48);
  const theta = (hold - 0.5) * 1.58,
    ax = 158 + 85 * Math.sin(theta),
    ay = -19 - 85 * Math.cos(theta);
  rect(x, 8, -2, 304, 2, ink);
  function belt(a, l) {
    rect(x, a, -13, l, 13, ink);
    for (let i = 0; i < (l - 5) / 11; i++) dot(x, a + 7 + i * 11, -6.9, 3.3, white);
  }
  belt(24, 70);
  belt(208, 78);
  function block(a, b) {
    rect(x, a - 8, b - 15, 16, 15, blue);
    rect(x, a - 5, b - 12, 5, 2, '#95c2ff');
  }
  for (let j = 0; j < k; j++) block(223 + j * 24, -13);
  if (a < 0.32) block(77, -13);
  else if (a < 1.54) block(X, Y + 20);
  else block(target, -13);
  if (a > 1.16 && k < 2) block(lerp(36, 77, p(a, 1.16, 2.32)), -13);
  if (k === 2 && a > 1.66) {
    x.fillStyle = white;
    x.fillRect(209, -32, 82, 19);
    for (let j = 0; j < 3; j++) {
      let xx = 223 + j * 24 + p(a, 1.66, 2.4) * 105;
      if (xx < 304) block(xx, -13);
    }
    block(lerp(36, 77, p(a, 1.66, 2.4)), -13);
  }
  x.lineCap = 'round';
  function seg(a, b, c, d, l) {
    line(x, a, b, c, d, l, ink);
    line(x, a, b, c, d, l - 5, white);
  }
  seg(158, -19, ax, ay, 16);
  const dist = Math.hypot(X - ax, Y - 3 - ay);
  seg(ax, ay, X, Y - 3, 8);
  seg(ax, ay, ax + ((X - ax) * 26) / dist, ay + ((Y - 3 - ay) * 26) / dist, 14);
  function pivot(a, b, r) {
    dot(x, a, b, r, ink);
    dot(x, a, b, r - 2.8, white);
    dot(x, a, b, r * 0.32, ink);
  }
  pivot(ax, ay, 11);
  pivot(158, -19, 12);
  pivot(X, Y - 3, 7);
  poly(
    x,
    [
      [135, -3],
      [143, -19],
      [174, -19],
      [182, -3],
    ],
    ink,
  );
  rect(x, 131, -6, 55, 6, ink);
  rect(x, 150, -15, 16, 3, blue);
  let z = 13 - 3.8 * (p(a, 0.12, 0.27) - p(a, 1.52, 1.65));
  line(x, X - z, Y + 4, X + z, Y + 4, 3, ink);
  for (let i of [-1, 1]) line(x, X + i * z, Y + 4, X + i * z, Y + 15, 2.6, ink);
  x.restore();
};

const scenes = { home: zamboni, writing: paperPlane, projects: assembly };
export function drawScene(canvas, time) {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(2, 2);
  ctx.clearRect(0, 0, width, height);
  const colors = document.documentElement.dataset.theme === 'dark' ? night : day;
  scenes[canvas.dataset.scene](ctx, width, height, time, colors);
  ctx.restore();
}
// Animate the worked tree from Figure 1b of arXiv:2511.08595.
export function drawPruning(canvas, seconds) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  const t = seconds % 6.8,
    small = w < 520,
    ratio = w / h;
  const clamp = (n) => Math.min(1, Math.max(0, n)),
    ease = (n) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(n));
  const start = ease(t / 0.52),
    open = ease((t - 0.36) / 0.62),
    match = ease((t - 1.5) / 0.65),
    merge = ease((t - 3.01) / 0.94),
    reset = ease((t - 5.9) / 0.78);
  const ink = '#132253',
    blue = '#3854ee',
    muted = '#a5b5de',
    pale = '#f4f6ff',
    accent = '#ffce75';
  let W = 500,
    H = 500 / ratio;
  c.save();
  c.scale(w / W, w / W);
  c.fillStyle = '#e7ecff';
  c.fillRect(0, 0, W, H);
  let y0 = 0.21 * H,
    y1 = 0.421 * H,
    y2 = 0.65 * H,
    y3 = 0.86 * H,
    R = Math.min(20, H * 0.069);
  const text = (s, x, y, size, color = ink, weight = 550, align = 'center') => {
    c.fillStyle = color;
    c.font = weight + ' ' + size + 'px -apple-system,BlinkMacSystemFont,Arial,sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(s, x, y);
  };
  const line = (x, y, a, b, color, n = 2.3) => {
    c.strokeStyle = color;
    c.lineWidth = n;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  };
  const node = (x, y, name, fill, fg, scale = 1) => {
    if (scale < 0.001) return;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.fillStyle = fill;
    c.beginPath();
    c.arc(0, 0, R, 0, Math.PI * 2);
    c.fill();
    if (fill === pale) {
      c.strokeStyle = muted;
      c.lineWidth = 1.7;
      c.stroke();
    }
    if (!small) text(name, 0, 0.7, R * 0.86, fg, 620);
    c.restore();
  };
  if (small) {
    y0 = H * 0.14;
    y1 = H * 0.35;
    y2 = H * 0.625;
    R = Math.min(23, H * 0.083);
  } else {
    text('SSDP', 20, H * 0.102, 18, blue, 660, 'left');
    text(
      t < 1.8 ? 'Expand branches' : t < 3.6 ? 'Find similar pairs' : 'Merge duplicates',
      480,
      H * 0.102,
      17,
      ink,
      580,
      'right',
    );
  }
  const grow = 1 - reset;
  const a = [93, 250, 407];
  for (let j = 0; j < 3; j++) {
    let X = a[j];
    line(250, y0, 250 + (X - 250) * start * grow, y0 + (y1 - y0) * start * grow, muted);
    for (let side of [-1, 1]) {
      let x = X + side * 39;
      line(X, y1, X + (x - X) * open * grow, y1 + (y2 - y1) * open * grow, muted);
      if (j !== 1) {
        line(x, y2, x + (X - x) * merge * grow, y2 + (y3 - y2) * merge * grow, blue, 2.7);
        node(X, y3, j ? 'M₂' : 'M₁', blue, '#fff', merge * grow);
      }
    }
    if (j !== 1 && match > 0) {
      c.globalAlpha = match * grow;
      c.setLineDash([3.5, 4.2]);
      line(X - 39, y2, X + 39, y2, ink, 2);
      c.setLineDash([]);
      if (!small) text(j ? '0.89' : '0.92', X, y2 - 12, 13.5, ink, 570);
      c.globalAlpha = 1;
    }
    for (let side of [-1, 1]) {
      let fill = j !== 1 && match > 0.2 ? accent : pale;
      node(X + side * 39, y2, 'ABC'[j] + (side < 0 ? '₁' : '₂'), fill, ink, open * grow);
    }
    node(X, y1, 'ABC'[j], pale, ink, start * grow);
  }
  node(250, y0, 'r', ink, 'white');
  if (!small && H > 226 && match > 0) {
    c.globalAlpha = match * grow;
    text(merge < 0.74 ? '2 matching pairs' : '6 nodes → 4', 250, y3, 16, blue, 630);
    c.globalAlpha = 1;
  }
  c.restore();
}
