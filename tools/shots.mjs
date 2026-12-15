// tools/shots.mjs — render the four entry screenshots from the real game.
// Serves game/ on a loopback port, drives headless Chromium over CDP
// (no dependencies: Node's built-in WebSocket), opens each ?shot= state
// from shots.json at 1280x720 and captures JPEGs into screenshots/.
//
//   node tools/shots.mjs            (CHROME_BIN overrides the browser path)

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

async function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(cache)) {
    for (const entry of (await readdir(cache)).sort().reverse()) {
      const candidate = join(cache, entry, 'chrome-linux', 'chrome');
      if (entry.startsWith('chromium') && existsSync(candidate)) return candidate;
    }
  }
  return 'chromium';
}

function serveGame() {
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = join(root, 'game', path === '/' ? 'index.html' : path);
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// Minimal CDP client: id-matched calls plus one-shot event waiters.
function cdpClient(ws) {
  let nextId = 1;
  const pending = new Map();
  const waiters = [];
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method) {
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i].method === msg.method) {
          waiters[i].resolve(msg.params);
          waiters.splice(i, 1);
        }
      }
    }
  });
  return {
    call(method, params = {}, sessionId) {
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
      });
    },
    once(method) {
      return new Promise((resolve) => waiters.push({ method, resolve }));
    },
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const shots = JSON.parse(await readFile(join(root, 'shots.json'), 'utf8'));
  const server = await serveGame();
  const port = server.address().port;
  const chrome = await findChrome();
  const browser = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--remote-debugging-port=0', '--window-size=1280,720', 'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    browser.stderr.on('data', (chunk) => {
      buf += chunk;
      const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    browser.on('exit', () => reject(new Error(`chromium exited early: ${buf.slice(-400)}`)));
    setTimeout(() => reject(new Error('timed out waiting for DevTools socket')), 20000);
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  const cdp = cdpClient(ws);
  const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
  await cdp.call('Page.enable', {}, sessionId);
  await cdp.call('Emulation.setDeviceMetricsOverride',
    { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }, sessionId);

  await mkdir(join(root, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    const loaded = cdp.once('Page.loadEventFired');
    await cdp.call('Page.navigate',
      { url: `http://127.0.0.1:${port}/index.html${shot.query}` }, sessionId);
    await loaded;
    await sleep(700); // let markers pop and fonts settle
    const { data } = await cdp.call('Page.captureScreenshot',
      { format: 'jpeg', quality: 86, captureBeyondViewport: false }, sessionId);
    const bytes = Buffer.from(data, 'base64');
    await writeFile(join(root, 'screenshots', shot.name), bytes);
    console.log(`${shot.name}: ${bytes.length} bytes`);
  }

  ws.close();
  browser.kill();
  server.close();
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
