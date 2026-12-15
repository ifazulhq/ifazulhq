import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const PORT = Number(process.env.PORT || 4321);

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSectionMarkup(config, mode) {
  const img = (name, width, alt) =>
    `<img src="/profile/cards/${name}-${mode}.svg" width="${width}" alt="${esc(alt)}">`;

  const pairs = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const chunk = config.projects.slice(i, i + 2);
    const html = chunk
      .map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noreferrer">${img(`project-${p.repo}`, '49%', `${p.name} — ${p.description}`)}</a>`)
      .join(' ');
    pairs.push(`<p class="row">${html}</p>`);
  }

  const links = config.links
    .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noreferrer">${img(`link-${l.id}`, '23%', `${l.label} (${l.handle})`)}</a>`)
    .join(' ');

  return `
    <div class="readme-box ${mode}">
      <div class="readme-topbar">
        <span><strong>${esc(config.username)}</strong> / README.md</span>
        <span class="mode-pill">${mode.toUpperCase()}</span>
      </div>
      <div class="readme-body">
        <p class="row">${img('header', '100%', `${config.fullName} header`)}</p>
        <p class="row">${img('about', '100%', `About ${config.fullName}`)}</p>
        <p class="row">${img('stack', '100%', 'Tech stack')}</p>
        <p class="row">${img('stats', '49%', 'GitHub stats')} ${img('languages', '49%', 'Top languages')}</p>
        <p class="row">${img('streak', '100%', 'Contribution streak')}</p>
        <p class="row">${img('projects-header', '100%', 'Projects heading')}</p>
        ${pairs.join('\n')}
        <p class="row">${links}</p>
        <p class="row">${img('footer', '100%', 'Footer progress bar')}</p>
      </div>
    </div>
  `;
}

function buildHtml(config) {
  const darkPanel = buildSectionMarkup(config, 'dark');
  const lightPanel = buildSectionMarkup(config, 'light');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(config.username)} / README.md — Local Preview</title>
  <style>
    :root { color-scheme: dark light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      background: #090c10;
      color: #e6edf3;
      padding: 24px 16px 64px;
    }
    body.theme-light { background: #f6f8fa; color: #1f2328; }
    .toolbar {
      max-width: 1840px;
      margin: 0 auto 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      background: #161b22;
      border: 1px solid #30363d;
      color: #e6edf3;
    }
    .toolbar-left { display: flex; align-items: center; gap: 12px; font-size: 14px; }
    .toolbar-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    button {
      border: 1px solid #30363d;
      background: #21262d;
      color: #e6edf3;
      padding: 7px 14px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    button.active { background: #e1141a; border-color: #ff5a5e; color: #fff; }
    .stage {
      display: flex;
      justify-content: center;
      gap: 28px;
      flex-wrap: wrap;
      max-width: 1860px;
      margin: 0 auto;
    }
    .readme-box {
      width: 100%;
      max-width: 896px;
      border-radius: 8px;
      overflow: hidden;
    }
    .readme-box.dark {
      background: #0d1117;
      border: 1px solid #30363d;
      color: #e6edf3;
    }
    .readme-box.light {
      background: #ffffff;
      border: 1px solid #d0d7de;
      color: #1f2328;
    }
    .readme-topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 18px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      border-bottom: 1px solid rgba(128, 128, 128, 0.25);
    }
    .mode-pill {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      background: rgba(225, 20, 26, 0.16);
      color: #ff5a5e;
    }
    .light .mode-pill { color: #9a0b10; }
    .readme-body { padding: 18px 20px; }
    .row {
      margin: 0 0 12px;
      text-align: center;
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 1.5%;
    }
    .row:last-child { margin-bottom: 0; }
    .row a { display: contents; }
    .row img { display: inline-block; vertical-align: top; height: auto; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-left">
      <strong>GitHub README Preview (896px width)</strong>
      <span>All SVGs loop every 12s</span>
    </div>
    <div class="toolbar-actions">
      <button id="btn-both" class="active" onclick="setView('both')">Side-by-Side</button>
      <button id="btn-dark" onclick="setView('dark')">Dark Mode</button>
      <button id="btn-light" onclick="setView('light')">Light Mode</button>
    </div>
  </div>
  <div class="stage">
    <div id="wrap-dark" style="width: 100%; max-width: 896px;">${darkPanel}</div>
    <div id="wrap-light" style="width: 100%; max-width: 896px;">${lightPanel}</div>
  </div>
  <script>
    function setView(view) {
      const darkEl = document.getElementById('wrap-dark');
      const lightEl = document.getElementById('wrap-light');
      document.querySelectorAll('.toolbar-actions button').forEach((b) => b.classList.remove('active'));
      document.getElementById('btn-' + view).classList.add('active');
      document.body.classList.toggle('theme-light', view === 'light');
      darkEl.classList.toggle('hidden', view === 'light');
      lightEl.classList.toggle('hidden', view === 'dark');
    }
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    if (reqUrl.pathname === '/' || reqUrl.pathname === '/index.html') {
      const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
      const html = buildHtml(config);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
      return;
    }

    if (reqUrl.pathname.startsWith('/profile/cards/') && reqUrl.pathname.endsWith('.svg')) {
      const rel = reqUrl.pathname.slice(1);
      const filePath = path.resolve(ROOT, rel);
      const cardsDir = path.resolve(__dirname, 'cards');
      if (!filePath.startsWith(cardsDir + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const svg = await fs.readFile(filePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(svg);
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Preview server running at http://localhost:${PORT}`);
});
