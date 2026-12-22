// Repeatable texture keeps covers consistent across pages and resizes.
function randseed(seed = 9) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function setup(c, w, h) {
  c.width = w * 3;
  c.height = h * 3;
  let x = c.getContext('2d');
  x.scale(3, 3);
  return x;
}

// Render the same marks twice, once for the print and once for their fade times.
// The timing pass never consumes the random sequence that positions the marks.
const fadeTimes = new WeakMap();
const grays = Array.from({ length: 256 }, (_, n) => 'rgb(' + n + ',' + n + ',' + n + ')');
function makeTimingBrush() {
  const random = randseed(467);
  return () => grays[Math.floor(random() * 256)];
}

// Build a layered landscape, then apply an ordered monochrome dither.
function grove(el, target, timing) {
  let w = el.offsetWidth,
    h = el.offsetHeight,
    c = setup(target, w, h),
    n = Math.round(w / 1.2),
    m = Math.round((n * h) / w);
  const r = randseed(1567),
    g = document.createElement('canvas');
  g.width = n;
  g.height = m;
  const a = g.getContext('2d'),
    pi = Math.PI;
  if (timing) {
    const values = a.createImageData(n, m);
    const random = randseed(467);
    for (let i = 0; i < values.data.length; i += 4) {
      values.data[i] = Math.floor(random() * 256);
      values.data[i + 3] = 255;
    }
    a.putImageData(values, 0, 0);
    c.imageSmoothingEnabled = false;
    c.drawImage(g, 0, 0, w, h);
    return;
  }
  function fill(v) {
    a.fillStyle = 'rgb(' + v + ' ' + v + ' ' + v + ')';
  }
  function line(x, y, u, v, b) {
    a.beginPath();
    a.moveTo(x, y);
    a.lineTo(u, v);
    a.lineWidth = b;
    a.strokeStyle = a.fillStyle;
    a.stroke();
  }
  function pine(x, y, H) {
    line(x, y, x, y - H, Math.max(0.78, H * 0.022));
    for (let i = 0; i < 23; i++) {
      let t = i / 25,
        Y = y - H + t * H * 0.91,
        k = (t + 0.09) * (0.085 + 0.14 * r()) * H;
      for (let s of [-1, 1]) {
        let v = (0.7 + r() * 0.36) * s * k;
        a.beginPath();
        a.moveTo(x, Y);
        a.lineTo(x + v, Y + H * 0.074);
        a.lineTo(x + 0.73 * v, Y + H * 0.067);
        a.lineTo(x + v * 1.22, Y + H * (0.084 + 0.07 * r()));
        a.lineTo(x, Y + H * 0.078);
        a.fill();
      }
    }
  }
  let sky = a.createLinearGradient(0, 0, 0, m * 0.69);
  sky.addColorStop(0, '#929292');
  sky.addColorStop(1, '#fff');
  a.fillStyle = sky;
  a.fillRect(0, 0, n, m);
  let cx = n * 0.636,
    cy = m * 0.255,
    rad = m * 0.14;
  fill(255);
  a.beginPath();
  a.arc(cx, cy, rad, 0, 2 * pi);
  a.fill();
  for (let i = 0; i < 45; i++) {
    let x = r() * n,
      y = r() * m * 0.49;
    fill(253);
    a.globalAlpha = 0.4;
    line(x, y, x + r() * n * 0.125, y, 0.5 + r());
  }
  a.globalAlpha = 1;
  function mountains(u, j) {
    let q = u * 6.7 + j * 0.9;
    return (
      0.34 +
      j * 0.088 +
      Math.sin(q * 1.45 + j * 0.6) * 0.065 +
      Math.sin(q * 2.7) * 0.039 +
      Math.sin(q * 5.7) * 0.012 +
      Math.sin(q * 11.3) * 0.005
    );
  }
  for (let j = 0; j < 5; j++) {
    fill([199, 161, 127, 87, 39][j]);
    for (let i = 0; i < n; i++) {
      let y = m * mountains(i / n, j);
      a.fillRect(i, Math.round(y), 1, m);
      if (j >= 2 && r() > 0.37) pine(i, y + 1, (0.35 + 0.8 * r() ** 2) * m * 0.046 * (j - 1));
    }
  }
  let surface = 0.73 * m;
  for (let j = Math.floor(surface); j < m; j++) {
    let t = (j - surface) / (m - surface),
      x = n * (0.51 + Math.sin(t * 3.67 + 0.38) * 0.068),
      d = n * (0.18 + t * 0.19 + 0.021 * Math.sin(t * 13));
    fill(244);
    a.fillRect(x - d, j, 2 * d, 1);
    for (let i = 0; i < 11; i++) {
      fill(57 + r() * 153);
      a.fillRect(x + (r() - 0.5) * d * 2, j, r() * n * 0.061, 0.87);
    }
  }
  for (let s of [1, -1]) {
    for (let i = 0; i < 0.461 * n; i += 0.83) {
      let t = i / (0.461 * n),
        x = s == 1 ? i : n - i,
        y = m * (0.68 + 0.38 * t + 0.022 * Math.sin(t * 10));
      fill(21);
      a.fillRect(x, y, 1.5, m);
      if (r() < 0.39) pine(x, y + 1, m * (0.14 + 0.23 * r() ** 2) * (1.2 - t));
    }
  }
  fill(6);
  for (let [u, v, z] of [
    [0.044, 0.91, 0.78],
    [0.11, 0.92, 0.63],
    [0.199, 0.96, 0.49],
    [0.252, 1.05, 0.4],
    [0.085, 0.97, 0.8],
    [0.965, 0.92, 0.87],
    [0.872, 0.94, 0.65],
    [0.78, 1.02, 0.53],
    [0.71, 1.07, 0.41],
    [0.92, 0.93, 0.67],
  ])
    pine(n * u, m * v, m * z);
  let data = a.getImageData(0, 0, n, m),
    b = data.data;
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      let k = (i + j * n) * 4,
        mask = [
          [0, 8, 2, 10],
          [12, 4, 14, 6],
          [3, 11, 1, 9],
          [15, 7, 13, 5],
        ][j % 4][i % 4];
      let v = b[k] / 255 + (r() - 0.5) * 0.087 > (mask + 0.6) / 16 ? 249 : 14;
      b[k] = b[k + 1] = b[k + 2] = v;
    }
  a.putImageData(data, 0, 0);
  c.imageSmoothingEnabled = false;
  c.drawImage(g, 0, 0, w, h);
}

// Stack a series of slices for the medical imaging cover.
function scan(target, timing) {
  const b = timing ? grays[123] : '#111';
  const v = setup(target, 520, 365);
  v.scale(1, 365 / 255);
  v.fillStyle = b;
  v.fillRect(0, 0, 520, 255);
  for (let i = 0; i < 520; i += 6)
    for (let j = 0; j < 255; j += 6) {
      v.fillStyle = timing ? timing() : '#565656';
      v.fillRect(i, j, 0.95, 0.95);
    }
  for (let j = 0; j < 15; j++) {
    let a = 148 + 16 * j,
      u = 94 + j * 4.7;
    let p = new Path2D();
    p.moveTo(a, u - 72);
    p.bezierCurveTo(a + 49, u - 83, a + 68, u - 38, a + 65, u + 2);
    p.bezierCurveTo(a + 62, u + 52, a + 31, u + 78, a - 4, u + 72);
    p.bezierCurveTo(a - 43, u + 65, a - 66, u + 38, a - 65, u - 7);
    p.bezierCurveTo(a - 64, u - 40, a - 38, u - 71, a, u - 72);
    v.fillStyle = timing ? '#737373bb' : '#101010bb';
    v.fill(p);
    v.strokeStyle = timing ? grays[158] : '#fff';
    v.lineWidth = j === 7 ? 3.5 : 1.5;
    v.stroke(p);
    v.save();
    v.clip(p);
    v.fillStyle = j === 7 ? '#fff' : '#bbbbbb';
    for (let k = -70; k < 70; k += 3)
      for (let h = -74; h < 74; h += 3) {
        let scale =
          Math.abs(Math.sin(k / 9 + Math.sin(h * 0.081)) * Math.cos(h / 11)) +
          Math.cos((h * h + k * k) ** 0.5 * 0.12) * 0.5;
        let s = scale * 1.5 + 0.6;
        if (s > 0.66) {
          if (timing) v.fillStyle = timing();
          v.fillRect(a + k, u + h, s, s);
        }
      }
    v.restore();
  }
}
// Rasterize a pocket camera, then print it through the same screen as the other covers.
function cameraPrint(w, h) {
  const plate = document.createElement('canvas');
  plate.width = Math.ceil(w);
  plate.height = Math.ceil(h);
  const c = plate.getContext('2d');
  const gray = (n) => grays[n];
  const sweep = (x, y, dx, dy, tones) => {
    const gradient = c.createLinearGradient(x, y, x + dx, y + dy);
    tones.forEach((tone, i) => gradient.addColorStop(i / (tones.length - 1), gray(tone)));
    return gradient;
  };
  function box(x, y, width, height, radius, fill) {
    c.fillStyle = typeof fill === 'number' ? gray(fill) : fill;
    c.beginPath();
    c.roundRect(x, y, width, height, radius);
    c.fill();
  }
  function disc(x, y, r, fill) {
    c.fillStyle = typeof fill === 'number' ? gray(fill) : fill;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  box(0, 0, w, h, 0, sweep(0, 0, 0, h, [249, 247, 219]));
  const scale = Math.min(w / 435, h / 321);
  c.translate(w / 2, h / 2);
  c.scale(scale, scale);
  c.rotate(-0.159);
  c.translate(-171, -98);
  c.shadowColor = '#0009';
  c.shadowOffsetY = 13 * scale;
  c.shadowBlur = 16 * scale;
  box(3, 15, 343, 194, 22, 34);
  c.shadowColor = 'transparent';
  // Shutter, film advance dial and polished top plate.
  box(54, -12, 53, 17, 5, 13);
  box(57, -11, 47, 8, 3, sweep(57, 0, 47, 0, [142, 245, 119, 29]));
  box(229, -10, 70, 16, 4, 12);
  for (let x = 231; x < 299; x += 4) box(x, -9, 1.65, 9, 0, 206);
  box(1, 1, 346, 207, 23, 6);
  box(2, 2, 342, 201, 21, sweep(2, 2, 342, 0, [63, 221, 179, 98, 32]));
  box(3, 3, 336, 196, 20, 14);
  box(4, 4, 333, 189, 19, sweep(4, 0, 333, 0, [138, 238, 198, 245, 165, 107]));
  box(8, 5, 311, 3, 2, 255);
  box(2, 56, 337, 132, 5, 6);
  box(7, 61, 326, 125, 3, sweep(0, 60, 0, 125, [62, 23, 11]));
  for (let j = 63; j < 185; j += 4)
    for (let i = 9 + (j % 8); i < 331; i += 8) box(i, j, 2.5, 2, 0, 94);
  box(10, 191, 309, 4, 2, 230);
  box(16, 58, 42, 128, 10, sweep(16, 0, 42, 0, [31, 93, 42, 7, 15]));
  for (let y = 67; y < 183; y += 6) box(19, y, 32, 2, 1, 0);
  // Flash reflector, rangefinder and sensor.
  box(22, 15, 88, 32, 6, 9);
  box(26, 19, 80, 24, 4, 251);
  for (let x = 29; x < 104; x += 5) box(x, 20, 1.6, 22, 0, 79);
  box(29, 27, 74, 7, 1, 255);
  box(239, 14, 66, 33, 6, 8);
  box(244, 18, 55, 25, 4, sweep(244, 18, 12, 24, [200, 53, 3, 112]));
  box(251, 20, 15, 4, 1, 246);
  disc(128, 31, 8, 13);
  disc(126, 29, 3, 239);
  box(72, 76, 18, 9, 2, 215);
  // Raised barrel with a knurled silver ring.
  c.translate(182, 119);
  disc(7, 10, 94, 3);
  disc(4, 6, 92, sweep(-80, 0, 165, 0, [34, 119, 5, 67, 5]));
  disc(0, 0, 92, 6);
  disc(0, 0, 89, sweep(-70, -61, 128, 123, [255, 153, 33, 245, 76]));
  for (let i = 0; i < 128; i++) {
    c.rotate(Math.PI / 64);
    box(0, 79, 1.8, 9, 0, 26);
  }
  for (const [radius, gray] of [
    [81, 5],
    [77, 212],
    [75, 14],
    [66, 98],
    [64, 7],
    [59, 195],
    [57, 10],
  ])
    disc(0, 0, radius, gray);
  disc(0, 0, 53, sweep(-41, -33, 75, 77, [165, 18, 0, 5, 108]));
  disc(0, 0, 40, 9);
  disc(0, 0, 34, sweep(-22, -28, 44, 58, [91, 8, 0, 31]));
  disc(0, 0, 22, 1);
  disc(-18, -21, 9, 250);
  disc(-4, -31, 3.5, 200);
  disc(24, 19, 5.5, 127);
  const image = c.getImageData(0, 0, plate.width, plate.height);
  return (x, y) => 1 - image.data[4 * (Math.floor(x) + Math.floor(y) * image.width)] / 255;
}

function drawCover(el, target = el) {
  const timing = target === el ? null : makeTimingBrush();
  if (el.dataset.kind === 'scan') return scan(target, timing);
  if (el.dataset.kind === 'grove') return grove(el, target, timing);
  const w = el.offsetWidth,
    h = el.offsetHeight;
  const c = setup(target, w, h),
    kind = el.dataset.kind;
  const r = randseed(88);
  const W = 500,
    H = (W * h) / w,
    pi = Math.PI,
    T = 2 * pi;
  c.scale(w / W, w / W);
  c.fillStyle = timing ? grays[128] : '#f5f5f5';
  c.fillRect(0, 0, W, H);
  let sz = Math.round(W / (Math.max(w, 380) / 1.68));
  sz = Math.max(1.11, sz);
  function screen(fn, d = sz) {
    for (let j = 0; j <= H / d; j++) {
      for (let i = 0; i < W / d; i++) {
        let a = i * d,
          b = j * d;
        if (timing) {
          c.fillStyle = timing();
        } else {
          let m = fn(a, b);
          let s = Math.min(1, Math.max(0, m + 0.15 * (r() - 0.5)));
          let threshold =
            [
              [0, 8, 2, 10],
              [12, 4, 14, 6],
              [3, 11, 1, 9],
              [15, 7, 13, 5],
            ][j % 4][i % 4] / 16;
          c.fillStyle = threshold + 0.02 < s ? '#0e0f10' : '#fafaf9';
        }
        c.fillRect(a, b, d + 0.31, d + 0.31);
      }
    }
  }
  if (kind === 'field') {
    screen((a, b) => {
      let u = (a - 250) / W,
        v = (b - H / 2) / H;
      let m =
        Math.sin(u * 7 + 1.7 * v) + Math.cos(v * 5.3 - u * 4.45) + 0.32 * Math.cos(12 * u + 5 * v);
      let z = Math.cos(m * 3.5 + 2 * v - 0.5);
      return 0.48 + 0.51 * z + 0.1 * Math.sin(24 * m);
    }, 1.88);
  } else if (kind === 'camera') {
    screen(timing ? null : cameraPrint(W, H), 1.85);
  } else if (kind === 'channel') {
    // A channel mark with a beveled face, printed on the same grid as the fade.
    const size = Math.min(W, H * 1.14) / 370;
    const edge = (x, y) => {
      const u = Math.abs(x + y * 0.23),
        v = Math.abs(y);
      const bar = (a, b) => {
        const dx = Math.abs(a - 47) - 14,
          dy = b - 106;
        return Math.hypot(Math.max(0, dx), Math.max(0, dy)) + Math.min(0, Math.max(dx, dy)) - 8;
      };
      return Math.min(bar(u, v), bar(v, u));
    };
    screen((a, b) => {
      const u = (a - W * 0.5) / size,
        v = (b - H * 0.5) / size;
      const x = 0.925 * u - 0.38 * v + 15,
        y = (0.38 * u + 0.925 * v) / 0.82 + 25;
      const d = edge(x, y);
      if (d < 0) {
        if (d > -2.2) return 1;
        if (d > -5) return 0;
        return 0.12 + 0.13 * Math.sin(x * 0.024 + y * 0.019) + 0.11 * Math.cos(y * 0.034);
      }
      for (let k = 1; k <= 51; k += 1.5) {
        const py = y - k;
        if (edge(x, py) > 0) continue;
        const light = (edge(x + 1, py) - edge(x - 1, py)) / 2;
        return k > 48 || (k > 39 && k < 42) ? 1 : 0.78 + 0.33 * light + 0.11 * Math.cos(k / 6);
      }
      const shade = Math.max(0, 1 - Math.max(0, edge(x - 6, y - 61)) / 21);
      return 0.024 + 0.56 * shade + 0.1 * (b / H);
    }, 1.85);
  } else if (kind === 'cells') {
    c.save();
    c.translate(250, H / 2);
    c.rotate(-0.24);
    function ellipse(x, y, a, b, color, st = '#111', wt = 1.15) {
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, T);
      c.fillStyle = timing
        ? color.startsWith('#1') || color === '#000'
          ? grays[108]
          : grays[144]
        : color;
      c.fill();
      c.strokeStyle = timing ? grays[108] : st;
      c.lineWidth = wt;
      c.stroke();
    }
    for (let j = -5; j < 6; j++)
      for (let i = -6; i < 6; i++) {
        let a = i * 93 + (j % 2) * 46,
          b = j * 63 - 27,
          ht = 74;
        if (b < -(H * 0.7 + 190) || b > H * 0.7 + 180 || Math.abs(a) > 530) continue;
        let k = 45;
        c.fillStyle = timing ? grays[108] : '#0b0b0c';
        c.fillRect(a - k, b, 2 * k, ht);
        ellipse(a, b + ht, k, 26, '#101010');
        for (let d = -44; d <= 44; d += 1.52) {
          let z = Math.sqrt(1 - Math.pow(d / 45, 2)) * 26;
          let shade = 0.06 + 0.75 * Math.pow(0.5 + 0.5 * Math.cos(d * 0.13 + 2), 3);
          c.fillStyle = '#fff';
          for (let f = 0; f < ht; f += 1.9)
            if (r() < shade) {
              if (timing) c.fillStyle = timing();
              c.fillRect(a + d, b + z + f, 1.25, 1.68);
            }
        }
        ellipse(a, b, k, 25.5, '#f5f5f1', '#090909', 1.5);
        ellipse(a, b, 41, 23, '#fff');
        ellipse(a, b - 1, 36, 19, '#171717');
        ellipse(a, b - 1, 32, 17, '#fafafa');
        ellipse(a, b - 1, 16, 9, '#000');
        ellipse(a, b - 6, 14, 8, '#eee');
        for (let p = 0; p < 123; p++) {
          let t = (p / 123) * T;
          c.fillStyle = '#777';
          if (timing) c.fillStyle = timing();
          c.fillRect(a + Math.cos(t) * 39, b + Math.sin(t) * 21, 1, 1);
        }
      }
    c.restore();
  } else if (kind === 'dots') {
    c.fillStyle = timing ? grays[110] : '#0d0d0e';
    c.fillRect(0, 0, W, H);
    for (let j = 0; j < 230; j++)
      for (let i = 0; i < 295; i++) {
        let a = i / 295,
          b = j / 230;
        let z =
          Math.sin(3.3 * b + 2 * a) +
          0.28 * Math.sin(a * 7 + b * 8) +
          0.45 * Math.cos(a * 2.75 - b * 8.9);
        let t = a * 8 + 0.4 * Math.sin(b * 4);
        let y = 0.5 + 0.39 * Math.sin(t) * Math.sin(b * 3.14) + b * 0.6 - 0.3 + z * 0.15;
        let x = a * 560 - 30 + Math.cos(z * 2.4) * 22;
        let d = 0.45 + 0.92 * Math.pow(0.5 + 0.5 * Math.cos(b * 9 + a * 7), 2);
        c.fillStyle = timing ? timing() : '#fff';
        c.fillRect(x, y * H, d, d);
      }
  } else if (kind === 'knot') {
    // Depth buffer for a shaded tube following a trefoil knot.
    let grid = 1.85;
    if (timing) return screen(null, grid);
    let N = Math.ceil(W / grid),
      M = Math.ceil(H / grid),
      map = new Float32Array(N * M).fill(-999),
      br = new Float32Array(N * M),
      k = Math.min(W, H) * 0.15;
    for (let i = 0; i < 2500; i++) {
      let t = (i / 2500) * T;
      let a = W / 2 + k * (Math.sin(t) + 2 * Math.sin(2 * t)) * 1.16,
        b = H / 2 + k * (Math.cos(t) - 2 * Math.cos(2 * t) + 0.47) * 0.92,
        z = -Math.sin(3 * t) * k * 1.12;
      let R = 0.72 * k;
      for (let f = Math.floor((a - R) / grid); f <= (a + R) / grid; f++)
        for (let g = Math.floor((b - R) / grid); g <= (b + R) / grid; g++) {
          if (f < 0 || g < 0 || f >= N || g >= M) continue;
          let dx = (f * grid - a) / R,
            dy = (g * grid - b) / R,
            dz = Math.sqrt(1 - dx * dx - dy * dy),
            v = g * N + f;
          let dp = dz * R + z;
          if (dp > map[v]) {
            map[v] = dp;
            let l = -dx * 0.49 - dy * 0.73 + dz * 0.38;
            br[v] = 0.84 - 0.67 * l - 0.27 * Math.cos(dz * 4.1 + dp * 0.009) - (0.08 * dp) / k;
          }
        }
    }
    screen((a, b) => {
      let i = Math.round(a / grid) + N * Math.round(b / grid);
      return map[i] === -999 ? 0.044 : br[i];
    }, grid);
  }
}

function mapMarks(el) {
  const target = document.createElement('canvas');
  drawCover(el, target);
  const { width, height } = target;
  const data = target.getContext('2d').getImageData(0, 0, width, height).data;
  const times = new Uint8Array(width * height);
  for (let i = 0; i < times.length; i++) times[i] = data[i * 4];
  fadeTimes.set(el, times);
  return times;
}

// Repaint only when the available size changes, never on an animation frame.
const covers = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (!target.clientWidth || !target.clientHeight) continue;
    if (target.dataset.kind === 'scan' && fadeTimes.has(target)) continue;
    if (
      target.width === target.clientWidth * 3 &&
      target.height === target.clientHeight * 3 &&
      fadeTimes.has(target)
    )
      continue;
    drawCover(target);
    fadeTimes.delete(target);
    const warm = () => {
      if (!fadeTimes.has(target) && target.clientWidth && target.clientHeight) mapMarks(target);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) continue;
    if (window.requestIdleCallback) requestIdleCallback(warm);
    else setTimeout(warm, 16);
  }
});
for (const canvas of document.querySelectorAll('[data-kind]')) covers.observe(canvas);

// Fade the print itself. Each pixel gets its timing from the mark that drew it.
const transitions = new Map();
export function dissolve(button, reveal, enabled) {
  const old = transitions.get(button);
  if (old) return old.reverse(reveal);
  if (!enabled) return;
  const cover = button.closest('.cover');
  const print = cover.querySelector('[data-kind]');
  if (!print.clientWidth || !print.clientHeight) return;
  if (print.width === 300 && print.height === 150) drawCover(print);
  const overlay = document.createElement('canvas');
  overlay.className = 'art dissolve';
  overlay.setAttribute('aria-hidden', 'true');
  const ctx = overlay.getContext('2d');
  const opacity = new Uint8ClampedArray(256);
  let times, image, previous, frame;
  let progress = reveal ? 0 : 1;
  const finish = () => {
    cancelAnimationFrame(frame);
    button.classList.remove('dissolving');
    overlay.remove();
    transitions.delete(button);
  };
  function render() {
    const map = fadeTimes.get(print) || mapMarks(print);
    if (times !== map) {
      times = map;
      overlay.width = print.width;
      overlay.height = print.height;
      image = print.getContext('2d').getImageData(0, 0, print.width, print.height);
    }
    for (let n = 0; n < 256; n++) {
      const a = Math.max(0, Math.min(1, (progress - (0.46 * n) / 255) / 0.54));
      opacity[n] = 255 * (1 - a * a * (3 - 2 * a));
    }
    const data = image.data;
    for (let i = 0; i < times.length; i++) data[i * 4 + 3] = opacity[times[i]];
    ctx.putImageData(image, 0, 0);
  }
  function step(now) {
    progress += Math.max(0, now - previous) / (reveal ? 540 : -320);
    previous = now;
    if ((reveal && progress >= 1) || (!reveal && progress <= 0)) return finish();
    render();
    frame = requestAnimationFrame(step);
  }
  render();
  cover.append(overlay);
  button.classList.add('dissolving');
  transitions.set(button, {
    reverse(next) {
      reveal = next;
    },
    finish,
  });
  previous = performance.now();
  frame = requestAnimationFrame(step);
}

export function finishTransitions() {
  for (const transition of transitions.values()) transition.finish();
}
