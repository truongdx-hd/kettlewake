// Opens the real game in a real browser and lets a script press keys, move the mouse, read state and take pictures.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..', 'game');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openCabin({ width = 1280, height = 800 } = {}) {
  const server = http.createServer((req, res) => {
    const file = path.join(root, req.url === '/' ? 'index.html' : req.url);
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] }).end(fs.readFileSync(file));
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kettlewake-'));
  const browser = spawn(process.env.BROWSER_PATH ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', 'about:blank']);
  const address = await new Promise((resolve, reject) => {
    let said = ''; browser.stderr.on('data', (d) => { said += d; const m = said.match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
    setTimeout(() => reject(new Error(said)), 20000).unref();
  });
  const tab = (await (await fetch(`http://127.0.0.1:${new URL(address).port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  const waiting = new Map(), problems = []; let id = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data); if (m.id) waiting.get(m.id)(m);
    if (m.method === 'Runtime.exceptionThrown') problems.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) problems.push(m.params.response.url);
  };
  const cdp = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const js = async (expression) => { const { result } = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception.description); return result.result.value; };
  const key = (type, code) => cdp('Input.dispatchKeyEvent', { type, code, key: code.replace(/^Key|^Digit/, '') });
  const url = `http://127.0.0.1:${server.address().port}/`;
  const cabin = {
    js, problems, down: (c) => key('keyDown', c), up: (c) => key('keyUp', c),
    press: async (c, ms = 40) => { await key('keyDown', c); await pause(ms); await key('keyUp', c); },
    click: (selector) => js(`document.querySelector(${JSON.stringify(selector)}).click()`),
    open: async (voyage) => {
      await cdp('Page.navigate', { url }); await pause(1200);
      if (voyage) { await js(`localStorage.setItem('kettlewake-voyage', ${JSON.stringify(JSON.stringify(voyage))})`); await cdp('Page.navigate', { url }); await pause(1500); await js(`document.querySelector('[data-resume]').click()`); }
    },
    state: () => js(`JSON.parse(localStorage.getItem('kettlewake-voyage'))`),
    shoot: async (file, quality = 86) => { const { result } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality }); fs.writeFileSync(file, Buffer.from(result.data, 'base64')); return fs.statSync(file).size; },
    close: async () => { await cdp('Browser.close').catch(() => {}); server.close(); browser.kill(); },
  };
  return cabin;
}
