// 属性测试运行器：无第三方依赖，用本机 Chrome 无头模式加载真实页面，
// 在页面里对纯函数做随机采样 + 反例收缩（shrink）。
// 用法：node tests/property/run.mjs [--filter=lyric] [--iterations=200] [--seed=1] [--browser=path]

import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import properties from './properties.mjs';
import invariants from './invariants.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const PAGE = 'file:///' + ROOT.replace(/\\/g, '/') + '/web/index.html?proptest=1&agree=1';

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)=?(.*)$/);
  return m ? [m[1], m[2] || true] : [a, true];
}));

const SEED = Number(args.seed || 20261213);
const ITER = Number(args.iterations || 0);

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function findChrome() {
  if (args.browser) return String(args.browser);
  const candidates = [
    process.env.CHROME_PATH,
    'D:/ruanjian/GoogleChrome/Application/chrome.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('找不到 Chrome/Edge，可用 --browser=路径 指定');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startBrowser() {
  const port = 9461;
  const profile = path.join(process.env.TEMP || '/tmp', 'xs-proptest-' + Date.now());
  const proc = spawn(findChrome(), [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    '--window-size=430,932', '--remote-debugging-port=' + port,
    '--user-data-dir=' + profile, 'about:blank'
  ], { stdio: 'ignore' });
  let list = null;
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      list = await new Promise((res, rej) => {
        http.get('http://127.0.0.1:' + port + '/json/list', (r) => {
          let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(JSON.parse(d)));
        }).on('error', rej);
      });
      if (list.some((t) => t.type === 'page')) break;
    } catch (e) { /* retry */ }
  }
  if (!list) throw new Error('浏览器没有启动');
  const target = list.find((t) => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id; pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: PAGE });
  let ready = false;
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    try {
      const r = await send('Runtime.evaluate', { expression: '!!window.__xsProbe', returnByValue: true });
      if (r.result && r.result.value === true) { ready = true; break; }
    } catch (e) { /* retry */ }
  }
  if (!ready) throw new Error('页面没有加载出 __xsProbe（检查 index.html?proptest=1）');
  // 预热：file:// 下会弹「需要网络连接」「用户协议」，先把遮罩点掉，页面栈才有内容。
  for (let i = 0; i < 4; i++) {
    await send('Runtime.evaluate', {
      expression: "(function(){var hit=false;['我知道了','同意并继续','跳过'].forEach(function(t){var el=Array.prototype.find.call(document.querySelectorAll('button,a,span,div'),function(e){return e.textContent.trim()===t&&e.offsetParent!==null});if(el&&!hit){el.click();hit=true}});return hit})()",
      returnByValue: true
    });
    await sleep(400);
    const st = await send('Runtime.evaluate', { expression: 'window.__xsProbe && window.__xsProbe.pageState ? window.__xsProbe.pageState() : null', returnByValue: true });
    if (st.result && st.result.value && st.result.value.depth >= 1) break;
    try { await send('Runtime.evaluate', { expression: "window.__xsProbe && window.__xsProbe.switchTab && window.__xsProbe.switchTab('home')", returnByValue: true }); } catch (e) { }
    await sleep(300);
  }
  return { proc, ws, send, close() { try { ws.close(); } catch (e) { } try { proc.kill(); } catch (e) { } } };
}

async function evaluate(send, prop, input) {
  const expr = '(function(input){var P=window.__xsProbe;try{' + prop.check + '}catch(e){return {ok:false,detail:"throw: "+(e&&e.message)}}})(' + JSON.stringify(input) + ')';
  const result = await Promise.race([
    send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }),
    sleep(8000).then(() => ({ timeout: true }))
  ]);
  if (result.timeout) return { ok: false, detail: '断言超时' };
  if (result.exceptionDetails) {
    const ex = result.exceptionDetails.exception;
    return { ok: false, detail: '表达式异常：' + String((ex && (ex.description || ex.value)) || result.exceptionDetails.text || '') };
  }
  const value = result.result && result.result.value;
  if (!value || typeof value !== 'object') return { ok: false, detail: '断言没有返回 {ok}' };
  return value;
}

async function shrink(send, prop, input) {
  let best = input;
  let current = input;
  for (let depth = 0; depth < 6; depth++) {
    const cands = typeof prop.shrink === 'function' ? prop.shrink(current) : [];
    let picked = null;
    for (const cand of cands) {
      const r = await evaluate(send, prop, cand);
      if (!r.ok) { picked = cand; break; }
    }
    if (!picked) break;
    best = picked; current = picked;
  }
  return best;
}

(async () => {
  const only = args.filter ? String(args.filter) : '';
  const suites = properties.map((p) => Object.assign({ kind: 'property' }, p)).concat(invariants.map((p) => Object.assign({ kind: 'invariant' }, p)));
  const list = suites.filter((p) => !only || p.id.includes(only));
  if (!list.length) { console.error('没有匹配的属性用例'); process.exit(2); }
  console.log('属性/不变量测试：' + list.length + ' 组，种子 ' + SEED + '，页面 ' + PAGE);
  const browser = await startBrowser();
  let failures = 0;
  const summary = [];
  try {
    for (const prop of list) {
      const iterations = ITER || prop.iterations || 100;
      const rng = mulberry32(SEED ^ hash(prop.id));
      let failed = null;
      let failedAt = -1;
      let skipped = '';
      for (let i = 0; i < iterations; i++) {
        const input = prop.gen(rng, i);
        const r = await evaluate(browser.send, prop, input);
        if (r.skip) { skipped = String(r.skip); break; }
        if (!r.ok) { failed = input; failedAt = i; failed = { input, detail: r.detail }; break; }
      }
      if (skipped) {
        console.log('SKIP ' + prop.id + '  ' + skipped);
        summary.push({ id: prop.id, kind: prop.kind, ok: true, skipped: true, reason: skipped });
        continue;
      }
      if (failed) {
        failures++;
        const smaller = await shrink(browser.send, prop, failed.input);
        const confirm = await evaluate(browser.send, prop, smaller);
        console.log('FAIL ' + prop.id + '  (bug: ' + prop.bug + ')');
        console.log('     第 ' + (failedAt + 1) + '/' + iterations + ' 例失败：' + failed.detail);
        console.log('     最小反例：' + JSON.stringify(smaller));
        console.log('     复现：' + JSON.stringify(confirm));
        summary.push({ id: prop.id, kind: prop.kind, ok: false, detail: failed.detail, counterexample: smaller });
      } else {
        console.log((prop.kind === 'invariant' ? 'HOLDS ' : 'PASS  ') + prop.id + '  ' + iterations + ' 例');
        summary.push({ id: prop.id, kind: prop.kind, ok: true, iterations });
      }
    }
  } finally {
    browser.close();
  }
  const ok = failures === 0;
  console.log('');
  console.log((ok ? '全部通过' : failures + ' 组失败') + '（' + list.length + ' 组）');
  fs.writeFileSync(path.join(__dirname, 'last-run.json'), JSON.stringify({ seed: SEED, at: new Date().toISOString(), summary }, null, 2));
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error('运行失败：' + e.message); process.exit(1); });
