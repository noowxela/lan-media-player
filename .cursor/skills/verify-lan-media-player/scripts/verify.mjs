#!/usr/bin/env node
/**
 * verify-lan-media-player helper. Run from the repo root:
 *   node .cursor/skills/verify-lan-media-player/scripts/verify.mjs launch
 *   node .cursor/skills/verify-lan-media-player/scripts/verify.mjs doctor
 *   node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive <library|now-playing|transfer|tabs>
 *   node .cursor/skills/verify-lan-media-player/scripts/verify.mjs cleanup
 *
 * Target: the Expo web export (`npx expo export --platform web`) served statically.
 * The real product is an iOS dev build; native-only behaviour is out of reach here (see SKILL.md).
 * Env: VERIFY_PORT (default 4322), VERIFY_EVIDENCE (default /tmp/verify-lan-media-player-evidence),
 *      PLAYWRIGHT (path to playwright index.mjs if it does not resolve from this repo).
 * State: /tmp/verify-lan-media-player-run/{run.json,server.log}; export output /tmp/verify-lan-media-player-run/web
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(SKILL_DIR, '../../..');
const STATE_DIR = '/tmp/verify-lan-media-player-run';
const STATE_FILE = path.join(STATE_DIR, 'run.json');
const LOG_FILE = path.join(STATE_DIR, 'server.log');
const WEB_DIR = path.join(STATE_DIR, 'web');
const EVIDENCE = process.env.VERIFY_EVIDENCE || '/tmp/verify-lan-media-player-evidence';
const PORT = Number(process.env.VERIFY_PORT || 4322);
const BASE = `http://127.0.0.1:${PORT}`;

const readState = () => (fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) : null);
function alive(pid) { try { process.kill(pid, 0); return true; } catch { return false; } }
function portOpen(port) {
  return new Promise((resolve) => {
    const s = net.connect({ host: '127.0.0.1', port }, () => { s.end(); resolve(true); });
    s.on('error', () => resolve(false));
  });
}
async function status(url) { try { return (await fetch(url)).status; } catch { return 0; } }
async function run(cmd, args, log) {
  const c = spawn(cmd, args, { cwd: ROOT, stdio: ['ignore', log, log] });
  return new Promise((r) => c.on('close', r));
}

async function launch() {
  const st = readState();
  if (st && alive(st.pid)) throw new Error(`verification server already running (pid ${st.pid}, port ${st.port}); run cleanup first`);
  if (await portOpen(PORT)) throw new Error(`port ${PORT} is taken by a process this run did not start; set VERIFY_PORT to a free port`);
  fs.mkdirSync(STATE_DIR, { recursive: true });
  const log = fs.openSync(LOG_FILE, 'a');
  if (!fs.existsSync(path.join(ROOT, 'node_modules', 'expo'))) {
    if ((await run('npm', ['ci', '--no-audit', '--no-fund'], log)) !== 0) throw new Error(`npm ci failed; see ${LOG_FILE}`);
  }
  fs.writeSync(log, `\n--- export ${new Date().toISOString()} ---\n`);
  if ((await run('npx', ['expo', 'export', '--platform', 'web', '--output-dir', WEB_DIR], log)) !== 0) throw new Error(`expo export --platform web failed; see ${LOG_FILE}`);
  const child = spawn('node', [path.join(SKILL_DIR, 'scripts', 'static-server.mjs'), WEB_DIR, String(PORT)], {
    cwd: ROOT, detached: true, stdio: ['ignore', log, log],
  });
  child.unref();
  fs.closeSync(log);
  fs.writeFileSync(STATE_FILE, JSON.stringify({ pid: child.pid, port: PORT, startedAt: new Date().toISOString() }, null, 2));
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    if ((await status(`${BASE}/`)) === 200 && (await status(`${BASE}/transfer`)) === 200) {
      console.log(JSON.stringify({ ok: true, url: BASE, pid: child.pid, port: PORT, webDir: WEB_DIR }));
      return;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  try { process.kill(-child.pid, 'SIGTERM'); } catch {}
  throw new Error(`static server did not answer on ${BASE}/ within 30s; see ${LOG_FILE}`);
}

async function doctor() {
  const st = readState();
  const problems = [];
  if (!st) problems.push('no run.json: this verification run did not launch a server');
  else {
    if (!alive(st.pid)) problems.push(`pid ${st.pid} is not running`);
    if (st.port !== PORT) problems.push(`state port ${st.port} != VERIFY_PORT ${PORT}`);
  }
  for (const p of ['/', '/player', '/transfer']) {
    const code = await status(BASE + p);
    if (code !== 200) problems.push(`GET ${BASE}${p} -> ${code}`);
  }
  console.log(JSON.stringify({ ok: problems.length === 0, url: BASE, pid: st?.pid ?? null, problems }, null, 2));
  if (problems.length) process.exit(1);
}

async function loadChromium() {
  const req = createRequire(path.join(ROOT, 'package.json'));
  const tries = [process.env.PLAYWRIGHT, 'playwright', 'playwright-core'].filter(Boolean);
  for (const t of tries) {
    try {
      const m = t.startsWith('/') ? await import(pathToFileURL(t).href) : await import(pathToFileURL(req.resolve(t)).href);
      const c = m.chromium || m.default?.chromium;
      if (c) return c;
    } catch {}
  }
  throw new Error('Playwright not found. Run `npm i --no-save playwright` in the repo or set PLAYWRIGHT=/abs/path/to/playwright/index.mjs');
}

async function openBrowser() {
  const st = readState();
  if (!st || !alive(st.pid)) throw new Error('doctor would fail: run launch first');
  const chromium = await loadChromium();
  let browser;
  try { browser = await chromium.launch({ channel: 'chrome', headless: true }); }
  catch { browser = await chromium.launch({ headless: true }); }
  const context = await browser.newContext({ viewport: { width: 420, height: 860 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  return { browser, page, errors };
}

async function dismissWhatsNew(page) {
  const cont = page.getByRole('button', { name: /Continue/ });
  try { await cont.first().waitFor({ timeout: 6000 }); await cont.first().click(); await cont.first().waitFor({ state: 'hidden' }); return true; }
  catch { return false; }
}

async function proof(name, page, region, extra = {}) {
  const dir = path.join(EVIDENCE, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'aria.txt'), await region.ariaSnapshot());
  await page.screenshot({ path: path.join(dir, 'page.png') });
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ feature: name, url: page.url(), at: new Date().toISOString(), target: 'Expo web export (stand-in for the iOS app)', ...extra }, null, 2));
  console.log(JSON.stringify({ ok: true, feature: name, url: page.url(), evidence: dir }));
}

const assert = (cond, msg) => { if (!cond) throw new Error(`assertion failed: ${msg}`); };

async function drive(feature) {
  const { browser, page, errors } = await openBrowser();
  try {
    if (feature === 'library') {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      const shown = await dismissWhatsNew(page);
      await page.getByRole('heading', { level: 1, name: 'Library' }).waitFor();
      await page.getByText('No Songs Yet').waitFor();
      const importBtn = page.getByRole('button', { name: 'Import MP3s' });
      await importBtn.waitFor();
      await proof('library', page, page.locator('body'), { action: `opened Library; What's new sheet ${shown ? 'shown and dismissed with Continue' : 'not shown'}; empty state and Import MP3s visible`, pageErrors: errors });
      return;
    }
    if (feature === 'now-playing') {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await dismissWhatsNew(page);
      await page.getByRole('link', { name: 'Now Playing' }).click();
      await page.waitForURL((u) => new URL(u).pathname === '/player');
      await page.getByRole('heading', { level: 1, name: 'Nothing Playing' }).waitFor();
      for (const n of ['Previous', 'Play', 'Next']) assert(await page.getByRole('button', { name: n }).isDisabled(), `${n} should be disabled with an empty library`);
      await page.getByRole('slider', { name: 'Playback position' }).waitFor();
      await proof('now-playing', page, page.locator('body'), { action: 'tapped Now Playing tab; empty player with Previous/Play/Next disabled', pageErrors: errors });
      return;
    }
    if (feature === 'transfer') {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await dismissWhatsNew(page);
      await page.getByRole('link', { name: 'Transfer' }).click();
      await page.waitForURL((u) => new URL(u).pathname === '/transfer');
      await page.getByRole('heading', { level: 1, name: 'Share This Phone' }).waitFor();
      await page.getByRole('tab', { name: 'Join' }).click();
      await page.waitForTimeout(500);
      const joinText = await page.locator('body').innerText();
      await proof('transfer', page, page.locator('body'), { action: 'tapped Transfer tab (Host view), then switched to Join', joinExcerpt: joinText.slice(0, 400), pageErrors: errors });
      return;
    }
    if (feature === 'tabs') {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await dismissWhatsNew(page);
      const seen = [];
      for (const [tab, p] of [['Now Playing', '/player'], ['Transfer', '/transfer'], ['Library', '/']]) {
        await page.getByRole('link', { name: tab }).click();
        await page.waitForURL((u) => new URL(u).pathname === p);
        seen.push(`${tab} -> ${p}`);
      }
      // Settings is recorded, not asserted: on the web export it renders blank (expo-file-system is native-only).
      await page.getByRole('link', { name: 'Settings' }).click();
      await page.waitForTimeout(1500);
      const settingsText = (await page.locator('body').innerText()).trim();
      seen.push(`Settings -> ${new URL(page.url()).pathname}; visible text length ${settingsText.length}`);
      await proof('tabs', page, page.locator('body'), { action: seen, settingsBlankOnWeb: settingsText.length < 20, pageErrors: errors });
      return;
    }
    throw new Error(`unknown feature ${feature}; use library | now-playing | transfer | tabs`);
  } finally {
    await browser.close();
  }
}

async function cleanup() {
  const st = readState();
  if (st && alive(st.pid)) {
    try { process.kill(-st.pid, 'SIGTERM'); } catch { try { process.kill(st.pid, 'SIGTERM'); } catch {} }
    const t0 = Date.now();
    while (alive(st.pid) && Date.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 200));
    if (alive(st.pid)) { try { process.kill(-st.pid, 'SIGKILL'); } catch {} }
  }
  fs.rmSync(STATE_DIR, { recursive: true, force: true });
  const kept = fs.existsSync(EVIDENCE) ? fs.readdirSync(EVIDENCE) : [];
  console.log(JSON.stringify({ ok: true, stopped: st?.pid ?? null, evidenceKept: kept, evidence: EVIDENCE }));
}

const [cmd, arg] = process.argv.slice(2);
try {
  if (cmd === 'launch') await launch();
  else if (cmd === 'doctor') await doctor();
  else if (cmd === 'drive') await drive(arg);
  else if (cmd === 'cleanup') await cleanup();
  else { console.error('usage: verify.mjs launch | doctor | drive <feature> | cleanup'); process.exit(2); }
} catch (e) {
  console.error(JSON.stringify({ ok: false, error: e.message }));
  process.exit(1);
}
