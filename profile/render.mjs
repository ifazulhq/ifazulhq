import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT, 'README.md');
const FONT_400_PATH = path.join(ROOT, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
const FONT_700_PATH = path.join(ROOT, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2');

const CYCLE_SECONDS = 12;

const FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['000', '000', '000', '000', '000', '000', '000']
};

const STACK_ICON_MAP = {
  TypeScript: 'siTypescript',
  JavaScript: 'siJavascript',
  React: 'siReact',
  'Next.js': 'siNextdotjs',
  'Node.js': 'siNodedotjs',
  Express: 'siExpress',
  Prisma: 'siPrisma',
  PostgreSQL: 'siPostgresql',
  Redis: 'siRedis',
  Vercel: 'siVercel',
  HTML5: 'siHtml5',
  CSS3: 'siCss',
  Python: 'siPython',
  C: 'siC',
  Supabase: 'siSupabase',
  Git: 'siGit',
  Docker: 'siDocker',
  Tailwind: 'siTailwindcss',
  'Tailwind CSS': 'siTailwindcss',
  GraphQL: 'siGraphql',
  MongoDB: 'siMongodb'
};

const LANG_COLORS = {
  light: {
    TypeScript: '#3178C6',
    JavaScript: '#D99B00',
    Python: '#2D6BA3',
    HTML: '#D84315',
    CSS: '#6D28D9',
    'C++': '#DB2777',
    C: '#4B5563',
    Shell: '#15803D',
    Java: '#C2410C',
    Other: '#8C6E6A'
  },
  dark: {
    TypeScript: '#5BA4F8',
    JavaScript: '#FACC15',
    Python: '#60A5FA',
    HTML: '#FB7185',
    CSS: '#A78BFA',
    'C++': '#F472B6',
    C: '#9CA3AF',
    Shell: '#4ADE80',
    Java: '#FB923C',
    Other: '#8C6E6A'
  }
};

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function mixHex(a, b, t) {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function buildTheme(config, mode) {
  const palette = config.colors[mode];
  const isDark = mode === 'dark';
  const sq = palette.squares;
  // Derive 7 foreground portrait shades from the 5 theme square colors.
  const portraitFg = isDark
    ? [
        mixHex(sq[0], sq[1], 0.72),
        sq[1],
        sq[2],
        mixHex(sq[2], sq[3], 0.55),
        sq[3],
        mixHex(sq[3], sq[4], 0.52),
        mixHex(sq[4], '#FFFFFF', 0.22)
      ]
    : [
        sq[1],
        mixHex(sq[1], sq[2], 0.58),
        sq[2],
        mixHex(sq[2], sq[3], 0.55),
        sq[3],
        sq[4],
        mixHex(sq[4], '#1E0002', 0.45)
      ];

  return {
    mode,
    isDark,
    card: palette.card,
    surface: isDark ? mixHex(palette.card, '#FFFFFF', 0.04) : mixHex(palette.card, '#000000', 0.03),
    surfaceStrong: isDark ? mixHex(palette.card, '#FFFFFF', 0.07) : mixHex(palette.card, '#000000', 0.055),
    border: palette.border,
    text: palette.text,
    secondary: palette.secondary,
    accent: isDark ? sq[4] : sq[3],
    accentStrong: isDark ? sq[4] : sq[4],
    accentSoft: isDark ? sq[2] : sq[1],
    squares: sq,
    portraitShades: [sq[0], ...portraitFg]
  };
}

function makeSeededRng(seedStr) {
  const hash = crypto.createHash('sha256').update(seedStr).digest();
  let s = hash.readUInt32LE(0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shortHash(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 7);
}

function wrapLines(text, maxChars) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ' ' + w;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function formatDateShort(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00Z');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function buildSampleGitHubData(username) {
  const rng = makeSeededRng(`${username}-sample-calendar`);
  const weeks = [];
  const end = new Date('2026-12-15T00:00:00Z');
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - 52 * 7 - end.getUTCDay());

  let total = 0;
  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const cur = new Date(start);
      cur.setUTCDate(start.getUTCDate() + w * 7 + d);
      if (cur > end) break;
      const inStreakWindow = w >= 33 && w <= 35 && !(w === 33 && d < 2) && !(w === 35 && d > 5);
      const inCurrentWindow = w === 52 && d <= end.getUTCDay();
      let count = 0;
      if (inStreakWindow) {
        count = 2 + Math.floor(rng() * 7);
      } else if (inCurrentWindow) {
        count = 1 + Math.floor(rng() * 5);
      } else {
        const roll = rng();
        if (roll > 0.62) count = 1 + Math.floor(rng() * 2);
        if (roll > 0.84) count = 3 + Math.floor(rng() * 5);
        if (roll > 0.95) count = 8 + Math.floor(rng() * 5);
      }
      total += count;
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 7 ? 3 : 4;
      days.push({
        date: cur.toISOString().slice(0, 10),
        count,
        level,
        weekday: d
      });
    }
    weeks.push(days);
  }

  const flat = weeks.flat();
  let longest = { length: 0, start: null, end: null };
  let run = 0;
  let runStart = null;
  for (const day of flat) {
    if (day.count > 0) {
      if (run === 0) runStart = day.date;
      run++;
      if (run > longest.length) longest = { length: run, start: runStart, end: day.date };
    } else {
      run = 0;
      runStart = null;
    }
  }
  let idx = flat.length - 1;
  while (idx >= 0 && flat[idx].count === 0) idx--;
  let curLen = 0;
  let curStart = null;
  const curEnd = idx >= 0 ? flat[idx].date : null;
  while (idx >= 0 && flat[idx].count > 0) {
    curStart = flat[idx].date;
    curLen++;
    idx--;
  }

  return {
    isSample: true,
    username,
    stats: {
      commits: 412,
      prs: 18,
      issues: 11,
      stars: 24,
      repos: 8,
      followers: 14
    },
    totalContributions: total,
    streaks: {
      current: { length: curLen, start: curStart, end: curEnd },
      longest
    },
    weeks,
    languages: [
      { name: 'TypeScript', size: 480000, percent: 48 },
      { name: 'JavaScript', size: 270000, percent: 27 },
      { name: 'Python', size: 120000, percent: 12 },
      { name: 'CSS', size: 80000, percent: 8 },
      { name: 'HTML', size: 50000, percent: 5 }
    ]
  };
}

async function processPortrait(photoRelPath, cropConfig) {
  const fullPath = path.join(ROOT, photoRelPath);
  const meta = await sharp(fullPath).metadata();
  const crop = cropConfig ?? (() => {
    const size = Math.min(meta.width, meta.height);
    return {
      left: Math.round((meta.width - size) / 2),
      top: Math.round((meta.height - size) * 0.25),
      width: size,
      height: size
    };
  })();

  const { data } = await sharp(fullPath)
    .extract(crop)
    .sharpen({ sigma: 0.9 })
    .resize(40, 40, { kernel: 'lanczos3' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = 40;
  const H = 40;
  const lum = new Float32Array(W * H);
  const bg = new Uint8Array(W * H);

  let sr = 0, sg = 0, sb = 0, sc = 0;
  for (let y = 0; y < 4; y++) {
    for (let x = W - 4; x < W; x++) {
      const i = (y * W + x) * 3;
      sr += data[i];
      sg += data[i + 1];
      sb += data[i + 2];
      sc++;
    }
  }
  sr /= sc;
  sg /= sc;
  sb /= sc;

  for (let i = 0; i < W * H; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  function isSky(idx) {
    const r = data[idx * 3];
    const g = data[idx * 3 + 1];
    const b = data[idx * 3 + 2];
    const dist = Math.hypot(r - sr, g - sg, b - sb);
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    return dist < 72 || (lum[idx] > 152 && chroma < 24);
  }

  const queue = [];
  for (let x = 0; x < W; x++) {
    if (isSky(x)) {
      bg[x] = 1;
      queue.push(x);
    }
  }
  for (let y = 0; y < H; y++) {
    for (const x of [0, W - 1]) {
      const idx = y * W + x;
      if (!bg[idx] && isSky(idx)) {
        bg[idx] = 1;
        queue.push(idx);
      }
    }
  }
  while (queue.length) {
    const idx = queue.pop();
    const x = idx % W;
    const y = (idx / W) | 0;
    for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
        const nIdx = ny * W + nx;
        if (!bg[nIdx] && isSky(nIdx)) {
          bg[nIdx] = 1;
          queue.push(nIdx);
        }
      }
    }
  }

  // Keep only the main foreground component (removes isolated leaves/noise).
  const comp = new Int32Array(W * H).fill(-1);
  let bestId = -1;
  let bestSize = 0;
  let idCounter = 0;
  for (let i = 0; i < W * H; i++) {
    if (bg[i] || comp[i] !== -1) continue;
    const stack = [i];
    comp[i] = idCounter;
    let size = 0;
    while (stack.length) {
      const cur = stack.pop();
      size++;
      const x = cur % W;
      const y = (cur / W) | 0;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
          const nIdx = ny * W + nx;
          if (!bg[nIdx] && comp[nIdx] === -1) {
            comp[nIdx] = idCounter;
            stack.push(nIdx);
          }
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      bestId = idCounter;
    }
    idCounter++;
  }
  for (let i = 0; i < W * H; i++) {
    if (comp[i] !== bestId) bg[i] = 1;
  }

  // Clamp bright sky-bleed rim pixels bordering the background (two passes for thin hair wisps).
  let cleanLum = new Float32Array(lum);
  for (let pass = 0; pass < 2; pass++) {
    const nextLum = new Float32Array(cleanLum);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (bg[i]) continue;
        let touchesBg = false;
        const fgNeighbors = [];
        for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
            const nIdx = ny * W + nx;
            if (bg[nIdx]) touchesBg = true;
            else fgNeighbors.push(cleanLum[nIdx]);
          }
        }
        if (touchesBg && fgNeighbors.length > 0) {
          const minN = Math.min(...fgNeighbors);
          nextLum[i] = Math.min(cleanLum[i], minN + 14);
        }
      }
    }
    cleanLum = nextLum;
  }

  const fgLums = [];
  for (let i = 0; i < W * H; i++) {
    if (!bg[i]) fgLums.push(cleanLum[i]);
  }
  fgLums.sort((a, b) => a - b);
  const pMin = fgLums[Math.floor(fgLums.length * 0.04)];
  const pMax = fgLums[Math.floor(fgLums.length * 0.96)];
  const span = Math.max(1, pMax - pMin);

  const lightLevels = new Uint8Array(W * H);
  const darkLevels = new Uint8Array(W * H);

  for (let i = 0; i < W * H; i++) {
    if (bg[i]) continue;
    const t = Math.max(0, Math.min(1, (cleanLum[i] - pMin) / span));
    const shaped = Math.pow(t, 1.08);
    lightLevels[i] = Math.max(1, Math.min(7, 1 + Math.floor((1 - shaped) * 6.999)));
    darkLevels[i] = Math.max(1, Math.min(7, 1 + Math.floor(shaped * 6.999)));
  }

  return { width: W, height: H, lightLevels, darkLevels };
}

class FontManager {
  constructor(buf400, buf700) {
    this.buf400 = buf400;
    this.buf700 = buf700;
    this.cache = new Map();
  }

  async subsetCss(text400, text700 = '') {
    const parts = [];
    if (text400) {
      const chars = [...new Set(text400)].sort().join('');
      const key = `400:${chars}`;
      let b64 = this.cache.get(key);
      if (!b64) {
        const sub = await subsetFont(this.buf400, chars, { targetFormat: 'woff2' });
        b64 = sub.toString('base64');
        this.cache.set(key, b64);
      }
      parts.push(
        `@font-face { font-family: 'JetBrains Mono'; font-style: normal; font-weight: 400; src: url(data:font/woff2;base64,${b64}) format('woff2'); }`
      );
    }
    if (text700) {
      const chars = [...new Set(text700)].sort().join('');
      const key = `700:${chars}`;
      let b64 = this.cache.get(key);
      if (!b64) {
        const sub = await subsetFont(this.buf700, chars, { targetFormat: 'woff2' });
        b64 = sub.toString('base64');
        this.cache.set(key, b64);
      }
      parts.push(
        `@font-face { font-family: 'JetBrains Mono'; font-style: normal; font-weight: 700; src: url(data:font/woff2;base64,${b64}) format('woff2'); }`
      );
    }
    return parts.join('\n');
  }
}

function resolveBrandIcon(name, theme) {
  const key = STACK_ICON_MAP[name];
  if (key && simpleIcons[key]) {
    const icon = simpleIcons[key];
    let hex = `#${icon.hex}`;
    const [r, g, b] = hexToRgb(hex);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (theme.isDark && lum < 55) hex = theme.text;
    if (!theme.isDark && lum > 170) hex = mixHex(hex, '#1E0B0C', 0.45);
    if (!theme.isDark && name === 'React') hex = '#0284C7';
    if (name === 'JavaScript') {
      return {
        kind: 'badge',
        bg: '#F7DF1E',
        fg: theme.isDark ? '#140A0B' : '#1E0B0C',
        path: icon.path
      };
    }
    return { kind: 'path', color: hex, path: icon.path };
  }

  if (name === 'Java') {
    const color = theme.isDark ? '#FB923C' : '#EA580C';
    return {
      kind: 'lines',
      color,
      markup: `
        <path d="M5 11h10v4a5 5 0 0 1-10 0v-4Z" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M15 12h2.2a2.2 2.2 0 0 1 0 4.4H15" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M4 20h12" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M8.5 3.5c1.5 1.4-1.5 2.8 0 4.2M12 3.5c1.5 1.4-1.5 2.8 0 4.2" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>
      `
    };
  }

  const color = theme.accent;
  return {
    kind: 'lines',
    color,
    markup: `
      <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="${color}" stroke-width="1.8"/>
      <path d="M9.5 9.5L7 12l2.5 2.5M14.5 9.5L17 12l-2.5 2.5" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `
  };
}

function renderIconSvg(icon, x, y, size) {
  const scale = size / 24;
  if (icon.kind === 'badge') {
    return `<g transform="translate(${x} ${y}) scale(${scale.toFixed(4)})"><rect x="3" y="4" width="18" height="17" rx="2" fill="${icon.fg}"/><path d="${icon.path}" fill="${icon.bg}"/></g>`;
  }
  if (icon.kind === 'path') {
    return `<g transform="translate(${x} ${y}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="${icon.color}"/></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${scale.toFixed(4)})">${icon.markup}</g>`;
}

function resolveLinkIcon(id, theme) {
  const color = theme.accent;
  if (id === 'instagram' && simpleIcons.siInstagram) {
    return `<path d="${simpleIcons.siInstagram.path}" fill="${color}"/>`;
  }
  if (id === 'github' && simpleIcons.siGithub) {
    return `<path d="${simpleIcons.siGithub.path}" fill="${theme.text}"/>`;
  }
  if (id === 'linkedin') {
    return `
      <rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="${color}" stroke-width="1.9"/>
      <path d="M8 10.5v6M8 7.5v.5M12 16.5v-3.5a2.5 2.5 0 0 1 5 0v3.5" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round"/>
    `;
  }
  return `
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="none" stroke="${color}" stroke-width="1.9"/>
    <path d="M3 6.5l9 6.5 9-6.5" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
  `;
}

function buildPopKeyframes(prefix, count, startPct, stepPct, risePct = 2.6, withScale = true) {
  let css = '';
  for (let i = 0; i < count; i++) {
    const t0 = (startPct + i * stepPct).toFixed(2);
    const tPeak = (startPct + i * stepPct + risePct * 0.55).toFixed(2);
    const t1 = (startPct + i * stepPct + risePct).toFixed(2);
    if (withScale) {
      css += `
@keyframes ${prefix}${i} {
  0%, ${t0}% { opacity: 0; transform: scale(0.35); }
  ${tPeak}% { opacity: 1; transform: scale(1.08); }
  ${t1}%, 86% { opacity: 1; transform: scale(1); }
  93%, 100% { opacity: 0; transform: scale(0.35); }
}
.${prefix}${i} { transform-box: fill-box; transform-origin: center; animation: ${prefix}${i} ${CYCLE_SECONDS}s ease-out infinite; }`;
    } else {
      css += `
@keyframes ${prefix}${i} {
  0%, ${t0}% { opacity: 0; }
  ${t1}%, 86% { opacity: 1; }
  93%, 100% { opacity: 0; }
}
.${prefix}${i} { animation: ${prefix}${i} ${CYCLE_SECONDS}s ease-out infinite; }`;
    }
  }
  return css;
}

function buildFlipKeyframes(prefix, count, startPct, stepPct, risePct = 3.2) {
  let css = '';
  for (let i = 0; i < count; i++) {
    const t0 = (startPct + i * stepPct).toFixed(2);
    const t1 = (startPct + i * stepPct + risePct).toFixed(2);
    css += `
@keyframes ${prefix}${i} {
  0%, ${t0}% { opacity: 0; transform: perspective(600px) rotateY(88deg) scale(0.86); }
  ${t1}%, 86% { opacity: 1; transform: perspective(600px) rotateY(0deg) scale(1); }
  93%, 100% { opacity: 0; transform: perspective(600px) rotateY(-65deg) scale(0.9); }
}
.${prefix}${i} { transform-box: fill-box; transform-origin: center; animation: ${prefix}${i} ${CYCLE_SECONDS}s ease-out infinite; }`;
  }
  return css;
}

function buildDropKeyframes(prefix, count, startPct, stepPct, risePct = 2.6) {
  let css = '';
  for (let i = 0; i < count; i++) {
    const t0 = (startPct + i * stepPct).toFixed(2);
    const tPeak = (startPct + i * stepPct + risePct * 0.7).toFixed(2);
    const t1 = (startPct + i * stepPct + risePct).toFixed(2);
    css += `
@keyframes ${prefix}${i} {
  0%, ${t0}% { opacity: 0; transform: translateY(-28px) scale(0.85); }
  ${tPeak}% { opacity: 1; transform: translateY(2px) scale(1.03); }
  ${t1}%, 86% { opacity: 1; transform: translateY(0) scale(1); }
  93%, 100% { opacity: 0; transform: translateY(10px) scale(0.75); }
}
.${prefix}${i} { transform-box: fill-box; transform-origin: center; animation: ${prefix}${i} ${CYCLE_SECONDS}s ease-out infinite; }`;
  }
  return css;
}

function wrapSvg({ width, height, label, theme, fontCss, extraCss, defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${esc(label)}">
  <style>
    ${fontCss}
    .t-reg { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 400; }
    .t-bold { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; }
    ${extraCss}
    @media (prefers-reduced-motion: reduce) {
      * { animation: none !important; }
    }
  </style>
  ${defs ? `<defs>${defs}</defs>` : ''}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${theme.card}" stroke="${theme.border}"/>
  ${body}
</svg>
`;
}

function renderCardHeader(title, cmd, theme, width, isSample = false) {
  let out = `
    <rect x="32" y="27" width="9" height="9" rx="2" fill="${theme.accent}"/>
    <text x="50" y="36" class="t-bold" font-size="14" fill="${theme.text}">${esc(title)}</text>
    <text x="${50 + title.length * 9 + 14}" y="36" class="t-reg" font-size="12.5" fill="${theme.secondary}">${esc(cmd)}</text>
  `;
  if (isSample) {
    const label = 'Sample data';
    const bw = 96;
    const bx = width - 32 - bw;
    out += `
      <rect x="${bx}" y="20" width="${bw}" height="22" rx="6" fill="${theme.surfaceStrong}" stroke="${theme.border}"/>
      <text x="${bx + bw / 2}" y="35" text-anchor="middle" class="t-reg" font-size="10.5" fill="${theme.secondary}">${label}</text>
    `;
  }
  return out;
}

function buildNamePixelGrid(shortName) {
  const clean = shortName.toUpperCase().slice(0, 8);
  const glyphs = [...clean].map((ch) => FONT_5X7[ch] || FONT_5X7[' ']);
  const letterCols = glyphs.reduce((sum, g) => sum + g[0].length, 0) + Math.max(0, glyphs.length - 1);
  const padLeft = 2;
  const padRight = 2;
  const cols = padLeft + letterCols + padRight;
  const rows = 9;
  const lit = Array.from({ length: rows }, () => Array(cols).fill(false));

  let cx = padLeft;
  for (const glyph of glyphs) {
    const w = glyph[0].length;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < w; c++) {
        if (glyph[r][c] === '1') {
          lit[r + 1][cx + c] = true;
        }
      }
    }
    cx += w + 1;
  }

  return { cols, rows, lit };
}

async function renderHeaderCard(config, theme, portrait, fonts) {
  const W = 1280;
  const H = 420;
  const roleText = config.role;
  const locText = config.location;
  const fontCss = await fonts.subsetCss(locText, roleText);

  // Left 40x40 portrait grid
  const pX = 32;
  const pY = 30;
  const pPitch = 9;
  const pSize = 7.5;
  const portraitBuckets = 24;
  let portraitBgRects = '';
  let portraitFgRects = '';
  const levels = theme.isDark ? portrait.darkLevels : portrait.lightLevels;

  for (let y = 0; y < portrait.height; y++) {
    for (let x = 0; x < portrait.width; x++) {
      const idx = y * portrait.width + x;
      const shade = levels[idx];
      const rx = pX + x * pPitch;
      const ry = pY + y * pPitch;
      if (shade === 0) {
        portraitBgRects += `<rect x="${rx}" y="${ry}" width="${pSize}" height="${pSize}" rx="1.8" fill="${theme.portraitShades[0]}"/>`;
      } else {
        const bucket = Math.min(portraitBuckets - 1, Math.floor(((x + y) / (portrait.width + portrait.height - 2)) * portraitBuckets));
        portraitFgRects += `<rect class="pf${bucket}" x="${rx}" y="${ry}" width="${pSize}" height="${pSize}" rx="1.8" fill="${theme.portraitShades[shade]}"/>`;
      }
    }
  }

  // Right 5x7 name grid
  const { cols, rows, lit } = buildNamePixelGrid(config.shortName);
  const gridLeft = 428;
  const gridMaxW = 816;
  const nPitch = Math.floor((gridMaxW + 3) / cols);
  const nSize = nPitch - 3;
  const gridTop = 44;
  const gridW = cols * nPitch - 3;
  const gridH = rows * nPitch - 3;
  const rng = makeSeededRng(`${config.username}-name-grid`);

  let nameBgRects = '';
  let nameLitRects = '';
  let clipRects = '';
  let nameCss = '';

  const colBuckets = Math.min(cols, 24);
  for (let b = 0; b < colBuckets; b++) {
    const tReveal = 7 + (b / colBuckets) * 14;
    const tLit = (tReveal + 2.6).toFixed(2);
    const tStart = tReveal.toFixed(2);
    nameCss += `
@keyframes lit${b} {
  0%, 4% { fill: ${theme.squares[1]}; opacity: 0.9; transform: scale(0.92); }
  ${tStart}% { fill: ${theme.squares[0]}; opacity: 0.95; transform: scale(0.85); }
  ${(tReveal + 1.2).toFixed(2)}% { fill: ${theme.accentStrong}; opacity: 1; transform: scale(1.1); }
  ${tLit}%, 86% { fill: ${theme.accentStrong}; opacity: 1; transform: scale(1); }
  93%, 100% { fill: ${theme.squares[0]}; opacity: 0.7; transform: scale(0.85); }
}
.lit${b} { transform-box: fill-box; transform-origin: center; animation: lit${b} ${CYCLE_SECONDS}s ease-out infinite; }`;
  }

  for (let s = 1; s <= 3; s++) {
    nameCss += `
@keyframes rbg${s} {
  0%, 6% { fill: ${theme.squares[s]}; }
  12%, 86% { fill: ${theme.squares[0]}; }
  94%, 100% { fill: ${theme.squares[s]}; }
}
.rbg${s} { animation: rbg${s} ${CYCLE_SECONDS}s ease-in-out infinite; }`;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = gridLeft + c * nPitch;
      const gy = gridTop + r * nPitch;
      if (lit[r][c]) {
        const b = Math.min(colBuckets - 1, Math.floor((c / cols) * colBuckets));
        nameLitRects += `<rect class="lit${b}" x="${gx}" y="${gy}" width="${nSize}" height="${nSize}" rx="3" fill="${theme.accentStrong}"/>`;
        clipRects += `<rect x="${gx}" y="${gy}" width="${nSize}" height="${nSize}" rx="3"/>`;
      } else {
        const rLevel = rng() < 0.48 ? 0 : rng() < 0.75 ? 1 : rng() < 0.92 ? 2 : 3;
        const cls = rLevel > 0 ? ` class="rbg${rLevel}"` : '';
        nameBgRects += `<rect${cls} x="${gx}" y="${gy}" width="${nSize}" height="${nSize}" rx="3" fill="${theme.squares[0]}"/>`;
      }
    }
  }

  const sweepCss = `
@keyframes nameSweep {
  0%, 21% { opacity: 0; transform: translateX(-220px) skewX(-18deg); }
  25% { opacity: 0.65; }
  36% { opacity: 0.65; transform: translateX(${gridW + 180}px) skewX(-18deg); }
  38%, 100% { opacity: 0; transform: translateX(${gridW + 180}px) skewX(-18deg); }
}
.sweepBar { animation: nameSweep ${CYCLE_SECONDS}s ease-in-out infinite; }
@keyframes metaFade {
  0%, 16% { opacity: 0; transform: translateY(8px); }
  22%, 86% { opacity: 1; transform: translateY(0); }
  93%, 100% { opacity: 0; transform: translateY(4px); }
}
.metaFade { animation: metaFade ${CYCLE_SECONDS}s ease-out infinite; }
`;

  const roleY = gridTop + gridH + 56;
  const locY = roleY + 42;
  const extraCss = buildPopKeyframes('pf', portraitBuckets, 1, 0.75, 2.4) + nameCss + sweepCss;

  const defs = `
    <clipPath id="nameLettersClip">${clipRects}</clipPath>
    <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  `;

  const body = `
    <g>${portraitBgRects}${portraitFgRects}</g>
    <g>${nameBgRects}${nameLitRects}</g>
    <g clip-path="url(#nameLettersClip)">
      <rect class="sweepBar" x="${gridLeft}" y="${gridTop - 10}" width="150" height="${gridH + 20}" fill="url(#sweepGrad)" opacity="0"/>
    </g>
    <g class="metaFade">
      <text x="${gridLeft}" y="${roleY}" class="t-bold" font-size="18.5" fill="${theme.text}">${esc(roleText)}</text>
      <rect x="${gridLeft}" y="${locY - 10}" width="10" height="10" rx="2" fill="${theme.accent}"/>
      <text x="${gridLeft + 18}" y="${locY}" class="t-reg" font-size="14.5" fill="${theme.secondary}">${esc(locText)}</text>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `${config.fullName} — ${config.role}, ${config.location}`,
    theme,
    fontCss,
    extraCss,
    defs,
    body
  });
}

async function renderAboutCard(config, theme, fonts) {
  const W = 1280;
  const commits = config.about;
  const rowH = 44;
  const startY = 82;
  const H = startY + commits.length * rowH + 24;

  const hashes = commits.map((c) => shortHash(`${c.message}|${c.date}`));
  const text400 = [
    'git log --graph',
    '(HEAD -> main)',
    ...hashes,
    ...commits.flatMap((c) => [c.message, c.date])
  ].join('');
  const fontCss = await fonts.subsetCss(text400, 'about');

  const lineX = 48;
  const topLineY = startY;
  const botLineY = startY + (commits.length - 1) * rowH;
  const lineLen = Math.max(1, botLineY - topLineY);

  const extraCss =
    `
@keyframes branchDraw {
  0%, 2% { stroke-dashoffset: ${lineLen}; opacity: 0.25; }
  21%, 86% { stroke-dashoffset: 0; opacity: 1; }
  93%, 100% { stroke-dashoffset: ${lineLen}; opacity: 0.25; }
}
.branchLine { stroke-dasharray: ${lineLen}; animation: branchDraw ${CYCLE_SECONDS}s ease-out infinite; }
` + buildPopKeyframes('cm', commits.length, 2, 3.6, 3.4, false);

  let rowsMarkup = '';
  for (let i = 0; i < commits.length; i++) {
    const c = commits[i];
    const y = startY + i * rowH;
    const isHead = i === 0;
    const hash = hashes[i];
    const headTag = isHead ? '(HEAD -> main) ' : '';
    const msgX = isHead ? 270 : 142;

    const node = isHead
      ? `<rect x="${lineX - 6}" y="${y - 6}" width="12" height="12" rx="3" fill="${theme.card}" stroke="${theme.accent}" stroke-width="2.5"/>`
      : `<rect x="${lineX - 4.5}" y="${y - 4.5}" width="9" height="9" rx="2" fill="${theme.accent}"/>`;

    rowsMarkup += `
      <g class="cm${i}">
        ${node}
        <text x="74" y="${y + 4.5}" class="t-reg" font-size="13.5" fill="${theme.secondary}">${esc(hash)}</text>
        ${isHead ? `<text x="142" y="${y + 4.5}" class="t-reg" font-size="13.5" fill="${theme.accent}">${esc(headTag)}</text>` : ''}
        <text x="${msgX}" y="${y + 4.5}" class="t-reg" font-size="14" fill="${theme.text}">${esc(c.message)}</text>
        <text x="${W - 36}" y="${y + 4.5}" text-anchor="end" class="t-reg" font-size="13" fill="${theme.secondary}">${esc(c.date)}</text>
      </g>
    `;
  }

  const body = `
    ${renderCardHeader('about', 'git log --graph', theme, W)}
    <line class="branchLine" x1="${lineX}" y1="${topLineY}" x2="${lineX}" y2="${botLineY}" stroke="${theme.accent}" stroke-width="2.5" stroke-linecap="round"/>
    ${rowsMarkup}
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `About ${config.fullName}: ${commits.map((c) => c.message).join('; ')}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderStackCard(config, theme, fonts) {
  const W = 1280;
  const cols = 8;
  const items = config.stack.slice(0, 16);
  const rows = Math.ceil(items.length / cols);
  const tileW = 138;
  const tileH = 122;
  const gap = 16;
  const startX = 32;
  const startY = 64;
  const H = startY + rows * tileH + (rows - 1) * gap + 28;

  const cmd = `ls ~/stack | wc -l ${items.length}`;
  const fontCss = await fonts.subsetCss([cmd, ...items].join(''), 'stack');
  const extraCss = buildFlipKeyframes('st', items.length, 1, 1.35, 3.4);

  let tiles = '';
  for (let i = 0; i < items.length; i++) {
    const name = items[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const tx = startX + col * (tileW + gap);
    const ty = startY + row * (tileH + gap);
    const icon = resolveBrandIcon(name, theme);
    const iconMarkup = renderIconSvg(icon, tx + (tileW - 44) / 2, ty + 20, 44);

    tiles += `
      <g class="st${i}">
        <rect x="${tx}" y="${ty}" width="${tileW}" height="${tileH}" rx="10" fill="${theme.surface}" stroke="${theme.border}"/>
        ${iconMarkup}
        <text x="${tx + tileW / 2}" y="${ty + 96}" text-anchor="middle" class="t-reg" font-size="12.5" fill="${theme.text}">${esc(name)}</text>
      </g>
    `;
  }

  const body = `
    ${renderCardHeader('stack', cmd, theme, W)}
    ${tiles}
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `Tech stack: ${items.join(', ')}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderStatsCard(config, data, theme, fonts) {
  const W = 630;
  const H = 380;
  const metrics = [
    { label: 'commits', value: data.stats.commits },
    { label: 'PRs', value: data.stats.prs },
    { label: 'issues', value: data.stats.issues },
    { label: 'stars', value: data.stats.stars },
    { label: 'repos', value: data.stats.repos }
  ];

  const cmd = `gh api /users/${config.username}`;
  const text400 = [cmd, data.isSample ? 'Sample data' : '', ...metrics.map((m) => m.label)].join('');
  const text700 = ['stats', ...metrics.map((m) => String(m.value))].join('');
  const fontCss = await fonts.subsetCss(text400, text700);

  const maxBlocks = 10;
  const blockSize = 18;
  const blockGap = 4;
  const colStep = 114;
  const baseX = 76;
  const bottomY = 312;

  // Precompute active block count per metric using log scale so small numbers still show.
  const activeCounts = metrics.map((m) =>
    m.value <= 0 ? 0 : Math.max(1, Math.min(maxBlocks, Math.round(1 + Math.log10(m.value) * 2.8)))
  );

  let activeBlockTotal = 0;
  for (const c of activeCounts) activeBlockTotal += c;
  const blockBucketCount = Math.max(1, activeBlockTotal);
  const blockStep = Math.min(1.1, 20 / blockBucketCount);

  let extraCss = buildDropKeyframes('sb', blockBucketCount, 1, blockStep, 2.4);
  extraCss += buildPopKeyframes('sn', metrics.length, 18, 1.4, 2.5);

  let towers = '';
  let blockIndex = 0;

  for (let mIdx = 0; mIdx < metrics.length; mIdx++) {
    const m = metrics[mIdx];
    const active = activeCounts[mIdx];
    const cx = baseX + mIdx * colStep;
    const bx = cx - blockSize / 2;

    for (let lvl = 0; lvl < active; lvl++) {
      const by = bottomY - (lvl + 1) * (blockSize + blockGap);
      const shadeIdx = Math.min(4, 1 + Math.floor((lvl / Math.max(1, maxBlocks - 1)) * 3.99));
      towers += `<rect class="sb${blockIndex}" x="${bx}" y="${by}" width="${blockSize}" height="${blockSize}" rx="3.5" fill="${theme.squares[shadeIdx]}"/>`;
      blockIndex++;
    }
    if (active === 0) {
      towers += `<rect x="${bx}" y="${bottomY - blockSize - blockGap}" width="${blockSize}" height="${blockSize}" rx="3.5" fill="${theme.squares[0]}"/>`;
    }

    const topBlockY = bottomY - Math.max(1, active) * (blockSize + blockGap) - 12;
    towers += `
      <rect x="${bx - 5}" y="${bottomY + 2}" width="${blockSize + 10}" height="2" rx="1" fill="${theme.border}"/>
      <text class="sn${mIdx} t-bold" x="${cx}" y="${topBlockY}" text-anchor="middle" font-size="16" fill="${theme.text}">${esc(m.value)}</text>
      <text x="${cx}" y="${bottomY + 24}" text-anchor="middle" class="t-reg" font-size="12.5" fill="${theme.secondary}">${esc(m.label)}</text>
    `;
  }

  const body = `
    ${renderCardHeader('stats', cmd, theme, W, data.isSample)}
    ${towers}
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `GitHub stats for ${config.username}: ${metrics.map((m) => `${m.value} ${m.label}`).join(', ')}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

function allocateHundredSquares(rawLangs) {
  const top = rawLangs.slice(0, 5);
  const restSize = rawLangs.slice(5).reduce((s, l) => s + l.size, 0);
  const items = restSize > 0 ? [...top, { name: 'Other', size: restSize }] : [...top];
  const total = items.reduce((s, l) => s + l.size, 0) || 1;

  const exact = items.map((l) => (l.size / total) * 100);
  const ints = exact.map((v) => Math.floor(v));
  let remainder = 100 - ints.reduce((a, b) => a + b, 0);

  const order = exact
    .map((v, i) => ({ i, frac: v - ints[i] }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder; k++) {
    ints[order[k % order.length].i]++;
  }

  return items
    .map((item, i) => ({ name: item.name, pct: ints[i] }))
    .filter((item) => item.pct > 0);
}

async function renderLanguagesCard(config, data, theme, fonts) {
  const W = 630;
  const H = 380;
  const langs = allocateHundredSquares(data.languages);
  const langPalette = LANG_COLORS[theme.mode];
  const fallbackPalette = [
    theme.accent,
    '#EA580C',
    '#D97706',
    '#0284C7',
    '#7C3AED',
    '#78716C'
  ];

  const assigned = langs.map((item, idx) => ({
    ...item,
    color: langPalette[item.name] || fallbackPalette[idx % fallbackPalette.length]
  }));

  const cmd = 'linguist --by-percent';
  const text400 = [cmd, data.isSample ? 'Sample data' : '', ...assigned.map((l) => `${l.name}${l.pct}%`)].join('');
  const fontCss = await fonts.subsetCss(text400, 'languages');

  const buckets = 25;
  let extraCss = buildPopKeyframes('lq', buckets, 1, 0.92, 2.4);
  extraCss += buildPopKeyframes('lr', assigned.length, 6, 3.0, 2.8, false);

  // Build 100 square colors from top language to least
  const squareColors = [];
  for (const item of assigned) {
    for (let k = 0; k < item.pct; k++) squareColors.push(item.color);
  }
  while (squareColors.length < 100) squareColors.push(theme.squares[2]);

  const gridX = 34;
  const gridY = 82;
  const sqSize = 22;
  const sqGap = 4;

  let gridMarkup = '';
  for (let idx = 0; idx < 100; idx++) {
    const r = Math.floor(idx / 10);
    const c = idx % 10;
    const x = gridX + c * (sqSize + sqGap);
    const y = gridY + r * (sqSize + sqGap);
    const bucket = Math.min(buckets - 1, Math.floor((idx / 100) * buckets));
    gridMarkup += `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="4" fill="${theme.squares[0]}"/>`;
    gridMarkup += `<rect class="lq${bucket}" x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="4" fill="${squareColors[idx]}"/>`;
  }

  const legendX = 330;
  const legendY = 98;
  const legendStep = 40;
  let legendMarkup = '';
  for (let i = 0; i < assigned.length; i++) {
    const item = assigned[i];
    const y = legendY + i * legendStep;
    legendMarkup += `
      <g class="lr${i}">
        <rect x="${legendX}" y="${y}" width="14" height="14" rx="3.5" fill="${item.color}"/>
        <text x="${legendX + 24}" y="${y + 11.5}" class="t-reg" font-size="14" fill="${theme.text}">${esc(item.name)}</text>
        <text x="${W - 34}" y="${y + 11.5}" text-anchor="end" class="t-reg" font-size="14" fill="${theme.secondary}">${item.pct}%</text>
      </g>
    `;
  }

  const body = `
    ${renderCardHeader('languages', cmd, theme, W, data.isSample)}
    ${gridMarkup}
    ${legendMarkup}
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `Languages: ${assigned.map((l) => `${l.name} ${l.pct}%`).join(', ')}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderStreakCard(config, data, theme, fonts) {
  const W = 1280;
  const H = 310;

  const weeks = data.weeks.slice(-53);
  const longest = data.streaks.longest;
  const current = data.streaks.current;
  const longestRange = longest.start ? `${formatDateShort(longest.start)} - ${formatDateShort(longest.end)}` : 'No streak yet';
  const currentRange = current.start ? `${formatDateShort(current.start)} - ${formatDateShort(current.end)}` : 'No active streak';
  const firstDay = weeks[0]?.[0]?.date;
  const lastWeek = weeks[weeks.length - 1];
  const lastDay = lastWeek?.[lastWeek.length - 1]?.date;
  const yearRange = firstDay && lastDay ? `${formatDateShort(firstDay)} - ${formatDateShort(lastDay)}` : 'Last 12 months';

  const cmd = 'git log --since="1 year"';
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const callouts = [
    { label: 'Total contributions', value: String(data.totalContributions), sub: yearRange },
    { label: 'Current streak', value: `${current.length} days`, sub: currentRange },
    { label: 'Longest streak', value: `${longest.length} days`, sub: longestRange, highlight: true }
  ];

  const text400 = [
    cmd,
    data.isSample ? 'Sample data' : '',
    'MonWedFriLessMore',
    ...monthNames,
    ...callouts.flatMap((c) => [c.label, c.sub])
  ].join('');
  const text700 = ['streak', ...callouts.map((c) => c.value)].join('');
  const fontCss = await fonts.subsetCss(text400, text700);

  const gridX = 64;
  const gridY = 102;
  const pitch = 15;
  const sqSize = 12;

  const weekBuckets = 24;
  let extraCss = buildPopKeyframes('yr', weekBuckets, 1, 0.55, 2.2);

  // Streak days light up sequentially after the year graph populates.
  const streakDays = [];
  for (let w = 0; w < weeks.length; w++) {
    for (const day of weeks[w]) {
      if (longest.start && day.date >= longest.start && day.date <= longest.end) {
        streakDays.push({ w, day });
      }
    }
  }
  const streakBuckets = Math.min(28, Math.max(1, streakDays.length));
  const streakStep = 14 / streakBuckets;
  for (let i = 0; i < streakBuckets; i++) {
    const t0 = (16.5 + i * streakStep).toFixed(2);
    const tPeak = (16.5 + i * streakStep + 1.4).toFixed(2);
    const t1 = (16.5 + i * streakStep + 2.6).toFixed(2);
    extraCss += `
@keyframes str${i} {
  0%, ${t0}% { opacity: 0; transform: scale(0.4); }
  ${tPeak}% { opacity: 1; transform: scale(1.25); }
  ${t1}%, 86% { opacity: 1; transform: scale(1); }
  93%, 100% { opacity: 0; transform: scale(0.4); }
}
.str${i} { transform-box: fill-box; transform-origin: center; animation: str${i} ${CYCLE_SECONDS}s ease-out infinite; }`;
  }
  extraCss += buildPopKeyframes('sc', callouts.length, 6, 4.5, 3.0, false);

  let monthsMarkup = '';
  let lastMonth = -1;
  let lastLabelWeek = -3;
  for (let w = 0; w < weeks.length; w++) {
    const first = weeks[w][0];
    if (!first) continue;
    const m = parseInt(first.date.slice(5, 7), 10) - 1;
    if (m !== lastMonth && w < weeks.length - 1) {
      if (w - lastLabelWeek >= 3) {
        monthsMarkup += `<text x="${gridX + w * pitch}" y="${gridY - 12}" class="t-reg" font-size="11" fill="${theme.secondary}">${monthNames[m]}</text>`;
        lastLabelWeek = w;
      }
      lastMonth = m;
    }
  }

  let graphMarkup = '';
  let streakHighlightMarkup = '';
  const streakIndexMap = new Map(streakDays.map((item, idx) => [item.day.date, idx]));

  for (let w = 0; w < weeks.length; w++) {
    const bucket = Math.min(weekBuckets - 1, Math.floor((w / Math.max(1, weeks.length)) * weekBuckets));
    for (const day of weeks[w]) {
      const x = gridX + w * pitch;
      const y = gridY + day.weekday * pitch;
      graphMarkup += `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${theme.squares[0]}"/>`;
      if (day.level > 0) {
        graphMarkup += `<rect class="yr${bucket}" x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${theme.squares[day.level]}"/>`;
      }
      const sIdx = streakIndexMap.get(day.date);
      if (sIdx !== undefined) {
        const sb = Math.min(streakBuckets - 1, Math.floor((sIdx / Math.max(1, streakDays.length)) * streakBuckets));
        streakHighlightMarkup += `<rect class="str${sb}" x="${x - 0.75}" y="${y - 0.75}" width="${sqSize + 1.5}" height="${sqSize + 1.5}" rx="3" fill="${theme.accentStrong}" stroke="${theme.card}" stroke-width="1.2"/>`;
      }
    }
  }

  const dayLabels = [
    { row: 1, text: 'Mon' },
    { row: 3, text: 'Wed' },
    { row: 5, text: 'Fri' }
  ]
    .map((d) => `<text x="32" y="${gridY + d.row * pitch + 10}" class="t-reg" font-size="10.5" fill="${theme.secondary}">${d.text}</text>`)
    .join('');

  const legendY = gridY + 7 * pitch + 18;
  let legend = `<text x="${gridX}" y="${legendY + 10}" class="t-reg" font-size="11" fill="${theme.secondary}">Less</text>`;
  for (let l = 0; l <= 4; l++) {
    legend += `<rect x="${gridX + 34 + l * 15}" y="${legendY}" width="11" height="11" rx="2.5" fill="${theme.squares[l]}"/>`;
  }
  legend += `<text x="${gridX + 114}" y="${legendY + 10}" class="t-reg" font-size="11" fill="${theme.secondary}">More</text>`;

  const panelX = 890;
  const panelW = 358;
  const panelH = 62;
  const panelGap = 11;
  const panelStartY = 74;

  let calloutsMarkup = '';
  for (let i = 0; i < callouts.length; i++) {
    const c = callouts[i];
    const py = panelStartY + i * (panelH + panelGap);
    const stroke = c.highlight ? theme.accent : theme.border;
    calloutsMarkup += `
      <g class="sc${i}">
        <rect x="${panelX}" y="${py}" width="${panelW}" height="${panelH}" rx="9" fill="${theme.surface}" stroke="${stroke}"/>
        <text x="${panelX + 16}" y="${py + 24}" class="t-reg" font-size="12" fill="${theme.secondary}">${esc(c.label)}</text>
        <text x="${panelX + 16}" y="${py + 48}" class="t-reg" font-size="11" fill="${theme.secondary}">${esc(c.sub)}</text>
        <text x="${panelX + panelW - 16}" y="${py + 39}" text-anchor="end" class="t-bold" font-size="20" fill="${c.highlight ? theme.accentStrong : theme.text}">${esc(c.value)}</text>
      </g>
    `;
  }

  const body = `
    ${renderCardHeader('streak', cmd, theme, W, data.isSample)}
    ${dayLabels}
    ${monthsMarkup}
    ${graphMarkup}
    ${streakHighlightMarkup}
    ${legend}
    ${calloutsMarkup}
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `Contribution streak: ${data.totalContributions} total contributions, current streak ${current.length} days, longest streak ${longest.length} days (${longestRange})`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderProjectsHeaderCard(config, theme, fonts) {
  const W = 1280;
  const H = 68;
  const cmd = `ls -la ~/repos`;
  const countText = `${config.projects.length} pinned`;
  const fontCss = await fonts.subsetCss(cmd + countText, 'projects');

  const squaresCount = config.projects.length;
  const extraCss = buildPopKeyframes('ph', squaresCount, 2, 2.5, 2.5);
  let indicators = '';
  for (let i = 0; i < squaresCount; i++) {
    const sx = W - 118 - (squaresCount - i) * 16;
    indicators += `<rect x="${sx}" y="27" width="11" height="11" rx="2.5" fill="${theme.squares[0]}"/>`;
    indicators += `<rect class="ph${i}" x="${sx}" y="27" width="11" height="11" rx="2.5" fill="${theme.squares[Math.min(4, i + 1)]}"/>`;
  }

  const body = `
    <rect x="32" y="29" width="9" height="9" rx="2" fill="${theme.accent}"/>
    <text x="50" y="38" class="t-bold" font-size="14" fill="${theme.text}">projects</text>
    <text x="136" y="38" class="t-reg" font-size="12.5" fill="${theme.secondary}">${esc(cmd)}</text>
    ${indicators}
    <text x="${W - 32}" y="38" text-anchor="end" class="t-reg" font-size="12.5" fill="${theme.secondary}">${esc(countText)}</text>
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `Projects section heading: ${config.projects.length} pinned repositories`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderProjectCard(project, index, theme, fonts) {
  const W = 630;
  const H = 212;
  const descLines = wrapLines(project.description, 62).slice(0, 2);
  const langColor = LANG_COLORS[theme.mode][project.language] || theme.accent;
  const tags = project.tags.slice(0, 3);

  const text400 = [
    ...descLines,
    project.language,
    ...tags,
    '->'
  ].join('');
  const fontCss = await fonts.subsetCss(text400, project.name);

  let extraCss = buildPopKeyframes('pr', 4, 1 + index * 1.4, 2.2, 2.6);
  extraCss += buildPopKeyframes('pt', tags.length, 8 + index * 1.4, 2.0, 2.5);

  // Decorative 2x2 square mark in top-left of card
  const iconSquares = `
    <rect x="30" y="30" width="9" height="9" rx="2" fill="${theme.squares[0]}"/>
    <rect class="pr0" x="30" y="30" width="9" height="9" rx="2" fill="${theme.squares[3]}"/>
    <rect x="42" y="30" width="9" height="9" rx="2" fill="${theme.squares[0]}"/>
    <rect class="pr1" x="42" y="30" width="9" height="9" rx="2" fill="${theme.squares[4]}"/>
    <rect x="30" y="42" width="9" height="9" rx="2" fill="${theme.squares[0]}"/>
    <rect class="pr2" x="30" y="42" width="9" height="9" rx="2" fill="${theme.squares[2]}"/>
    <rect x="42" y="42" width="9" height="9" rx="2" fill="${theme.squares[0]}"/>
    <rect class="pr3" x="42" y="42" width="9" height="9" rx="2" fill="${theme.squares[3]}"/>
  `;

  const descMarkup = descLines
    .map((line, i) => `<text x="30" y="${92 + i * 22}" class="t-reg" font-size="13.5" fill="${theme.secondary}">${esc(line)}</text>`)
    .join('');

  let tagX = W - 30;
  let tagsMarkup = '';
  for (let i = tags.length - 1; i >= 0; i--) {
    const t = tags[i];
    const pw = Math.max(54, t.length * 8 + 20);
    tagX -= pw;
    tagsMarkup = `
      <g class="pt${i}">
        <rect x="${tagX}" y="152" width="${pw}" height="26" rx="6" fill="${theme.surface}" stroke="${theme.border}"/>
        <text x="${tagX + pw / 2}" y="169" text-anchor="middle" class="t-reg" font-size="11.5" fill="${theme.secondary}">${esc(t)}</text>
      </g>
    ` + tagsMarkup;
    tagX -= 8;
  }

  const body = `
    ${iconSquares}
    <text x="64" y="46" class="t-bold" font-size="19" fill="${theme.text}">${esc(project.name)}</text>
    <text x="${W - 30}" y="46" text-anchor="end" class="t-reg" font-size="16" fill="${theme.accent}">-></text>
    ${descMarkup}
    <circle cx="36" cy="165" r="5.5" fill="${langColor}"/>
    <text x="50" y="169.5" class="t-reg" font-size="13" fill="${theme.text}">${esc(project.language)}</text>
    ${tagsMarkup}
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `${project.name} (${project.language}) — ${project.description}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderLinkButtonCard(link, index, theme, fonts) {
  const W = 286;
  const H = 74;
  const fontCss = await fonts.subsetCss(link.handle, link.label);
  const extraCss = buildPopKeyframes('lk', 2, 2 + index * 2.5, 3.0, 2.8);

  const body = `
    <g class="lk0">
      <rect x="13" y="15" width="44" height="44" rx="9" fill="${theme.surface}" stroke="${theme.border}"/>
      <g transform="translate(23 25)">${resolveLinkIcon(link.id, theme)}</g>
    </g>
    <g class="lk1">
      <text x="69" y="33" class="t-bold" font-size="15.5" fill="${theme.text}">${esc(link.label)}</text>
      <text x="69" y="53" class="t-reg" font-size="12" fill="${theme.secondary}">${esc(link.handle)}</text>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `${link.label}: ${link.handle}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function renderFooterCard(config, theme, fonts) {
  const W = 1280;
  const H = 92;
  const leftCmd = '$ git push origin main';
  const rightStatus = 'Everything up-to-date';
  const fontCss = await fonts.subsetCss(leftCmd + rightStatus, '');

  const barCount = 34;
  const barX = 348;
  const barY = 40;
  const sqSize = 12;
  const sqGap = 4;

  let extraCss = buildPopKeyframes('fb', barCount, 4, 0.55, 1.8);
  extraCss += buildPopKeyframes('fs', 1, 24, 1, 2.8, false);
  extraCss += buildPopKeyframes('fc', 1, 1, 1, 2.4, false);

  let squares = '';
  for (let i = 0; i < barCount; i++) {
    const sx = barX + i * (sqSize + sqGap);
    const level = 1 + Math.min(3, Math.floor((i / (barCount - 1)) * 3.99));
    squares += `<rect x="${sx}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${theme.squares[0]}"/>`;
    squares += `<rect class="fb${i}" x="${sx}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${theme.squares[level]}"/>`;
  }

  const body = `
    <g class="fc0">
      <rect x="32" y="41" width="10" height="10" rx="2" fill="${theme.accent}"/>
      <text x="52" y="51" class="t-reg" font-size="14.5" fill="${theme.text}">${esc(leftCmd)}</text>
    </g>
    ${squares}
    <text class="fs0 t-reg" x="${W - 32}" y="51" text-anchor="end" font-size="14.5" fill="${theme.accentStrong}">${esc(rightStatus)}</text>
  `;

  return wrapSvg({
    width: W,
    height: H,
    label: `${leftCmd} — ${rightStatus}`,
    theme,
    fontCss,
    extraCss,
    body
  });
}

async function validateSvg(filePath, svgText) {
  if (!svgText.startsWith('<svg ') || !svgText.trim().endsWith('</svg>')) {
    throw new Error(`Invalid SVG root in ${filePath}`);
  }
  if (/<script\b/i.test(svgText)) {
    throw new Error(`Forbidden <script> tag in ${filePath}`);
  }
  if (/\b(?:NaN|undefined)\b/.test(svgText)) {
    throw new Error(`Found NaN or undefined in ${filePath}`);
  }
  if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(svgText)) {
    throw new Error(`Unescaped ampersand in ${filePath}`);
  }
  const urlMatches = svgText.match(/https?:\/\//g);
  if (urlMatches) {
    // Allow only the XML namespace URL http://www.w3.org/2000/svg
    const badUrls = svgText.match(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/g);
    if (badUrls) {
      throw new Error(`External URL found in ${filePath}: ${badUrls[0]}`);
    }
  }
  const meta = await sharp(Buffer.from(svgText)).metadata();
  if (!meta.width || !meta.height) {
    throw new Error(`sharp failed to parse SVG dimensions for ${filePath}`);
  }
}

function pictureTag(name, width, alt) {
  return [
    `<picture>`,
    `<source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">`,
    `<source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg">`,
    `<img src="profile/cards/${name}-dark.svg" width="${width}" alt="${esc(alt)}">`,
    `</picture>`
  ].join('');
}

function buildReadme(config, data) {
  const projectPairs = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const chunk = config.projects.slice(i, i + 2);
    const links = chunk
      .map((p) => `<a href="${esc(p.url)}">${pictureTag(`project-${p.repo}`, '49%', `${p.name} — ${p.description}`)}</a>`)
      .join(' ');
    projectPairs.push(`<p align="center">\n  ${links}\n</p>`);
  }

  const linkButtons = config.links
    .map((l) => `<a href="${esc(l.url)}">${pictureTag(`link-${l.id}`, '23%', `${l.label} (${l.handle})`)}</a>`)
    .join(' ');

  return `<p align="center">
  ${pictureTag('header', '100%', `${config.fullName} — ${config.role}, ${config.location}`)}
</p>

<p align="center">
  ${pictureTag('about', '100%', `Git log timeline for ${config.fullName}`)}
</p>

<p align="center">
  ${pictureTag('stack', '100%', `Tech stack: ${config.stack.join(', ')}`)}
</p>

<p align="center">
  ${pictureTag('stats', '49%', `GitHub stats for ${config.username}: ${data.stats.commits} commits, ${data.stats.prs} PRs, ${data.stats.issues} issues, ${data.stats.stars} stars, ${data.stats.repos} repos`)} ${pictureTag('languages', '49%', `Top code languages for ${config.username}`)}
</p>

<p align="center">
  ${pictureTag('streak', '100%', `GitHub contribution calendar and streak: ${data.totalContributions} contributions, longest streak ${data.streaks.longest.length} days`)}
</p>

<p align="center">
  ${pictureTag('projects-header', '100%', `Pinned projects (${config.projects.length})`)}
</p>

${projectPairs.join('\n\n')}

<p align="center">
  ${linkButtons}
</p>

<p align="center">
  ${pictureTag('footer', '100%', 'git push origin main — Everything up-to-date')}
</p>
`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));

  let data;
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    data = JSON.parse(raw);
    data.isSample = false;
  } catch {
    data = buildSampleGitHubData(config.username);
  }

  const [buf400, buf700, portrait] = await Promise.all([
    fs.readFile(FONT_400_PATH),
    fs.readFile(FONT_700_PATH),
    processPortrait(config.photo, config.photoCrop)
  ]);

  const fonts = new FontManager(buf400, buf700);
  await fs.mkdir(CARDS_DIR, { recursive: true });

  const outputs = [];

  for (const mode of ['light', 'dark']) {
    const theme = buildTheme(config, mode);
    const jobs = [
      ['header', () => renderHeaderCard(config, theme, portrait, fonts)],
      ['about', () => renderAboutCard(config, theme, fonts)],
      ['stack', () => renderStackCard(config, theme, fonts)],
      ['stats', () => renderStatsCard(config, data, theme, fonts)],
      ['languages', () => renderLanguagesCard(config, data, theme, fonts)],
      ['streak', () => renderStreakCard(config, data, theme, fonts)],
      ['projects-header', () => renderProjectsHeaderCard(config, theme, fonts)],
      ...config.projects.map((p, idx) => [`project-${p.repo}`, () => renderProjectCard(p, idx, theme, fonts)]),
      ...config.links.map((l, idx) => [`link-${l.id}`, () => renderLinkButtonCard(l, idx, theme, fonts)]),
      ['footer', () => renderFooterCard(config, theme, fonts)]
    ];

    for (const [name, renderFn] of jobs) {
      const filename = `${name}-${mode}.svg`;
      const outPath = path.join(CARDS_DIR, filename);
      const svg = await renderFn();
      await validateSvg(outPath, svg);
      await fs.writeFile(outPath, svg, 'utf8');
      outputs.push(filename);
    }
  }

  const readme = buildReadme(config, data);
  await fs.writeFile(README_PATH, readme, 'utf8');

  console.log(`Rendered and validated ${outputs.length} SVG cards (${data.isSample ? 'sample data' : 'live GitHub data'}) and wrote README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
