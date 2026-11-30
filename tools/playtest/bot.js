// Keep Quiet playtest bot.
//
// Plays one episode through the real touch controls on a phone-sized
// screen and records everything a critic needs: screenshots at key
// moments, every line of text, every sound, catches, stuck moments and
// timings.
//
//   node tools/playtest/bot.js <episode 1-10> <outDir> [baseUrl]
//
// Needs a local server (python3 -m http.server 8765) and Playwright.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const EP = Number(process.argv[2]);
const OUT = process.argv[3];
const BASE = process.argv[4] || 'http://localhost:8765/';
const VIEW = { width: 393, height: 659 };

// The bot's plan per episode: objects to inspect, in order. Optional lore
// objects are included so critics see the writing; story-critical ones
// make it progress. Episode 10 uses a special lure routine.
const PLANS = {
  1: ['Sampler', 'Coat rack', 'Grandfather clock', 'Pencil marks', 'Nursery door', 'Family portrait', 'Fireplace',
    'Music box', 'Sheeted armchair', 'Diary', 'Bookshelf', 'Dining table', 'Sideboard', 'Telephone', 'Icebox',
    "Eli's phone", 'Music box', 'Nursery door', 'Crib', 'Rocking horse', 'Eli?'],
  2: ['Loose stones', 'Hole in the ceiling', 'Stairs up', 'Wine rack', 'Scratched notes', 'Tape recorder', 'Coal chute',
    'Boiler', 'Workbench', 'Coal chute', 'Coal heap (hide)', 'Tape recorder'],
  3: ['Coal chute', 'Gatehouse door', 'Potting bench', "Gardener's note", 'Wire spool', 'Grave', 'Small grave', 'New stone',
    'Well', 'Thick bush (hide)', 'Stone angel', 'Gatehouse door', "Gatekeeper's desk", 'Gatehouse phone'],
  4: ['Phone booth', 'Exchange doors', 'Dangling phone', 'Display counter', 'Washing machine', 'Big dryer', 'Exchange doors',
    'Reception desk', 'Line breaker A', 'Cable crate', 'Line breaker B', "Operator's desk", 'Switchboard'],
  5: ['Margaret', 'Radio', 'Mattress walls', 'Generator', 'Fuel can', 'Tire stack', 'Battery', 'Fuel can', 'Woodpile',
    'Fuel can', 'Generator', 'Margaret'],
  6: ['Trophy case', 'Lockers', 'Chalkboard', 'Music room door', 'Bookshelf', "Principal's desk", 'Scoreboard',
    'Music room door', 'Piano'],
  7: ['Votive candles', 'Altar', 'The bell', 'Chapel candles', 'Vestment table', 'Parish records', 'The bell'],
  8: ['Coat hooks', 'Front door', 'TV', 'Family photo', 'Mom?', 'Phone', 'Pinned letters', 'Your closet', 'Bathtub',
    'Mirror', 'Your bed', "Mom's bed", 'Front door'],
  9: ['KNOCK', 'Chalk arrow', 'Chalk arrow', "Thomas's things", 'Chalk arrow', 'Crack in the plaster', 'Chalk arrow', 'Chalk arrow',
    'Crack in the plaster', 'Chalk arrow', 'Chalk arrow', 'A little boy'],
  10: ['Thomas', 'LURE'],
};

const MAX_MS = 9.5 * 60 * 1000;
const log = [];
const t0 = Date.now();
const now = () => Date.now() - t0;
const record = (type, data) => log.push({ t: now(), type, ...data });

let shotCount = 0;
async function shot(page, label) {
  if (shotCount >= 40) return;
  const name = `${String(++shotCount).padStart(2, '0')}-${label.replace(/[^a-z0-9]+/gi, '-').slice(0, 40)}.png`;
  await page.screenshot({ path: path.join(OUT, name) });
  record('screenshot', { file: name, label });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => record('error', { message: e.message }));
  await page.addInitScript(() => { localStorage.clear(); window.__kqTimeScale = 2; });
  await page.goto(BASE);
  await page.waitForFunction(() => window.__game && __game.scene.isActive('Home'), null, { timeout: 20000 });
  if (EP === 1) {
    await page.waitForTimeout(1200);
    await shot(page, 'home-screen');
    await page.evaluate(() => __game.scene.getScene('Home').scene.start('LevelSelect'));
    await page.waitForTimeout(900);
    await shot(page, 'level-select');
  }
  const key = `Level${EP}`;
  await page.evaluate((k) => {
    __game.scene.getScenes(true).forEach((s) => s.scene.key !== 'Background' && s.scene.stop());
    __game.scene.start(k);
    __game.scene.sleep('Background');
  }, key);
  await page.waitForFunction((k) => { const s = __game.scene.getScene(k); return s && s.textBox; }, key);

  // Hooks: log every text batch and every sound.
  await page.evaluate((k) => {
    const s = __game.scene.getScene(k);
    window.__botLog = [];
    const t0 = performance.now();
    const show = s.textBox.show.bind(s.textBox);
    s.textBox.show = (lines, cb) => {
      window.__botLog.push({ t: performance.now() - t0, type: 'text', lines: (Array.isArray(lines) ? lines : [lines]).map((l) => (l && typeof l === 'object' ? l.text : l)), byBot: !!window.__botInspecting });
      return show(lines, cb);
    };
    const play = __kq.Sound.play.bind(__kq.Sound);
    __kq.Sound.play = (name, opts) => {
      if (name !== 'type' && name !== 'step') window.__botLog.push({ t: performance.now() - t0, type: 'sound', name });
      return play(name, opts);
    };
    const caught = s.caught.bind(s);
    s.caught = () => { if (!s.catching) window.__botLog.push({ t: performance.now() - t0, type: 'caught' }); return caught(); };
    const objective = s.setObjective.bind(s);
    s.setObjective = (text, target) => { window.__botLog.push({ t: performance.now() - t0, type: 'objective', text }); return objective(text, target); };
  }, key);

  const S = `const s = __game.scene.getScene("${key}");`;
  const ev = (code, arg) => page.evaluate(`((arg) => { ${S} ${code} })(${JSON.stringify(arg ?? null)})`);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tap = async (x, y) => { await touch('touchStart', x, y); await page.waitForTimeout(70); await touch('touchEnd'); };

  // Screen position (CSS px) of a world point.
  const toScreen = (wx, wy) => ev(`const c = s.cameras.main; const k = c.zoom / (__game.canvas.width / __game.canvas.getBoundingClientRect().width);
    return [(${'arg[0]'} - c.scrollX) * k, (${'arg[1]'} - c.scrollY) * k];`, [wx, wy]);

  // Read whatever is on screen at a human pace, then tap on.
  let lastTextShot = '';
  async function readText(label) {
    for (let i = 0; i < 200; i++) {
      if (now() > MAX_MS + 30000) return 'timeout';
      const st = await ev(`return { busy: s.textBox.busy, full: s.textBox.full, typing: s.textBox.typing,
        letter: s.uiLayer.list.some(o => o.depth === 4500), card: s.uiLayer.list.some(o => o.depth === 4700),
        bigMap: !!s.minimap.big, ending: !!s.ending };`);
      if (st.ending) return 'ending';
      if (st.card) { await page.waitForTimeout(500); continue; }
      if (st.letter) {
        await page.waitForTimeout(5000);
        await shot(page, 'letter');
        await tap(VIEW.width / 2, VIEW.height * 0.4);
        await page.waitForTimeout(800);
        continue;
      }
      if (!st.busy) return 'done';
      if (st.typing) { await page.waitForTimeout(250); continue; }
      if (st.full !== lastTextShot && shotCount < 40 && Math.random() < 0.6) {
        lastTextShot = st.full;
        await shot(page, label || 'text');
      }
      await page.waitForTimeout(Math.min(1600, 350 + st.full.length * 8));
      await tap(VIEW.width / 2, VIEW.height * 0.35);
      await page.waitForTimeout(200);
    }
    return 'timeout';
  }

  // Path planning on an 8px grid using the game's own collision.
  async function planTo(name) {
    return ev(`
      const visited = window.__botVisited = window.__botVisited || [];
      const p = s.props.find(q => q.name === arg && !q.hidden && !visited.includes(q));
      if (!p) return null;
      const G = 8, W = Math.ceil(s.map.width * 16 / G), H = Math.ceil(s.map.height * 16 / G);
      const free = (gx, gy) => !s.player.hitsWall(gx * G + 4, gy * G + 4);
      const sx = Math.floor(s.player.x / G), sy = Math.floor(s.player.y / G);
      const range = (p.range || 26) - 6;
      const goal = (gx, gy) => Math.hypot(gx * G + 4 - p.x, gy * G + 4 - p.y) <= range && s.map.hasLineOfSight(gx * G + 4, gy * G + 4, p.x, p.y, 12);
      const prev = new Map(); const q = [[sx, sy]]; prev.set(sx + ',' + sy, null); let end = null;
      while (q.length) { const [x, y] = q.shift(); if (goal(x, y)) { end = [x, y]; break; }
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k) || !free(nx, ny)) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
      if (!end) return { unreachable: true, x: p.x, y: p.y };
      const pts = []; for (let c = end; c; c = prev.get(c[0] + ',' + c[1])) pts.push({ x: c[0] * G + 4, y: c[1] * G + 4 });
      pts.reverse();
      window.__botTarget = p;
      return { path: pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1), px: p.x, py: p.y };
    `, name);
  }

  // Walk a path with a held finger in the control zone.
  async function walk(pts, { run = false } = {}) {
    const ox = VIEW.width / 2;
    const oy = VIEW.height * 0.87;
    let held = false;
    let lastProgress = Date.now();
    let best = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const target = pts[i];
      for (let step = 0; step < 120; step++) {
        const st = await ev(`return { x: s.player.x, y: s.player.y, locked: s.locked, busy: s.textBox.busy, ending: !!s.ending,
          lx: s.listener ? s.listener.x : 0, ly: s.listener ? s.listener.y : 0, la: s.listener ? s.listener.active : false,
          hunting: s.listener ? s.listener.state === 'hunt' : false };`);
        if (st.ending) { if (held) await touch('touchEnd'); return 'ending'; }
        if (st.locked || st.busy) {
          if (held) { await touch('touchEnd'); held = false; }
          const r = await readText('event');
          if (r === 'ending') return 'ending';
          lastProgress = Date.now();   // reading isn't being stuck
          continue;
        }
        const dx = target.x - st.x;
        const dy = target.y - st.y;
        const d = Math.hypot(dx, dy);
        if (d < 5) break;
        const remaining = d + (pts.length - i) * 16;
        if (remaining < best - 2) { best = remaining; lastProgress = Date.now(); }
        if (Date.now() - lastProgress > 5000) {
          const dbg = await ev(`return { tgt: s.controls.target, en: s.controls.enabled, pid: s.controls.pointerId, locked: s.locked, busy: s.textBox.busy, hidden: !!s.hiddenIn, v: [s.player.vx, s.player.vy] };`);
          record('stuck', { at: [Math.round(st.x / 16), Math.round(st.y / 16)], to: [Math.round(target.x), Math.round(target.y)], me: [Math.round(st.x), Math.round(st.y)], dbg });
          if (held) await touch('touchEnd');
          return 'stuck';
        }
        // Creep when it's close; walk normally otherwise; run for the lure.
        const near = st.la && Math.hypot(st.lx - st.x, st.ly - st.y) < 120;
        const mag = Math.min(run ? 40 : near ? 7 : 18, 4 + d * 0.5);   // joystick travel is 24pt; ease off near a waypoint
        const fx = ox + (dx / d) * mag;
        const fy = oy + (dy / d) * mag;
        if (!held) { await touch('touchStart', ox, oy); held = true; await page.waitForTimeout(40); }
        await touch('touchMove', fx, fy);
        await page.waitForTimeout(90);
        if (now() > MAX_MS) { await touch('touchEnd'); return 'timeout'; }
      }
    }
    if (held) await touch('touchEnd');
    return 'arrived';
  }

  async function inspect(name) {
    const plan = await planTo(name);
    if (!plan) { record('missing', { name }); return; }
    if (plan.unreachable) { record('unreachable', { name }); return; }
    const r = await walk(plan.path);
    if (r === 'ending') return 'ending';
    if (r === 'stuck') {
      // Fall back to placing the bot next to it, and note that we had to.
      await ev(`const p = window.__botTarget; for (const [dx, dy] of [[0,14],[0,-14],[14,0],[-14,0]]) {
        if (!s.player.hitsWall(p.x + dx, p.y + dy)) { s.player.x = p.x + dx; s.player.y = p.y + dy; s.player.vx = s.player.vy = 0; break; } }
        s.followers.forEach((f) => { f.stopped = false; f.teleport(s.player.x, s.player.y + 10); });
        s.cam.snapTo(s.player); s.drawPlayer();`);
      record('teleported', { name });
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(300);
    const [sx, sy] = await toScreen(plan.px, plan.py);
    const usedBefore = await ev('return window.__botTarget.used || 0;');
    await page.evaluate(() => (window.__botInspecting = true));
    await tap(sx, sy);
    await page.waitForTimeout(250);
    await page.evaluate(() => (window.__botInspecting = false));
    const used = (await ev('return window.__botTarget.used || 0;')) - usedBefore;
    record('inspect', { name, tapWorked: used > 0 });
    if (!used) {
      await ev('s.inspect(window.__botTarget);');
      record('tap-missed', { name });
    }
    await ev('(window.__botVisited = window.__botVisited || []).push(window.__botTarget);');
    const r2 = await readText(`inspect-${name}`);
    if (await ev('return !!(s.hiddenIn);')) {
      // Stay hidden until it has gone (the game says so), up to 15s.
      for (let w = 0; w < 30; w++) {
        await page.waitForTimeout(500);
        const safe = await ev(`return s.hideSafeShown || s.listeners.every(l => !l.active || Math.hypot(l.x - s.player.x, l.y - s.player.y) > 140);`);
        if (safe && w >= 3) break;
      }
      await shot(page, 'hiding');
      // A tap may only dismiss the message first; keep tapping until out.
      for (let k = 0; k < 4 && await ev('return !!(s.hiddenIn);'); k++) {
        await readText('hidden');
        await tap(VIEW.width / 2, VIEW.height * 0.35);
        await page.waitForTimeout(300);
      }
      await readText('unhide');
    }
    // Objects can be re-used later in the plan (doors, the music box).
    await ev('window.__botVisited = window.__botVisited.filter(q => !arg.includes(q.name));', ['Music box', 'Nursery door', 'Exchange doors', 'Gatehouse door', 'Coal chute', 'Tape recorder', 'Music room door', 'The bell', 'Generator', 'Margaret', 'Front door']);
    return r2;
  }

  async function saveLogs() {
    const pageLog = await page.evaluate(() => window.__botLog);
    const summary = await ev('return { completed: !!s.ending, catches: 0, objective: s.objective.text };');
    const all = [...pageLog.map((e) => ({ ...e, src: 'game' })), ...log.map((e) => ({ ...e, src: 'bot' }))].sort((a, b) => a.t - b.t);
    summary.catches = pageLog.filter((e) => e.type === 'caught').length;
    summary.stuck = log.filter((e) => e.type === 'stuck').length;
    summary.teleported = log.filter((e) => e.type === 'teleported').length;
    summary.tapMissed = log.filter((e) => e.type === 'tap-missed').length;
    summary.missing = log.filter((e) => e.type === 'missing' || e.type === 'unreachable').map((e) => e.name);
    summary.errors = log.filter((e) => e.type === 'error').map((e) => e.message);
    summary.minutes = +(now() / 60000).toFixed(1);
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify({ episode: EP, summary, events: all }, null, 1));
    // A readable transcript for critics.
    const lines = [`EPISODE ${EP} PLAYTHROUGH`, `Summary: ${JSON.stringify(summary)}`, ''];
    all.forEach((e) => {
      const ts = `[${(e.t / 1000).toFixed(1)}s]`;
      if (e.type === 'text') lines.push(`${ts} TEXT${e.byBot ? ' (after inspecting)' : ' (event)'}:`, ...e.lines.map((l) => `    ${l}`));
      else if (e.type === 'sound') lines.push(`${ts} sound: ${e.name}`);
      else if (e.type === 'objective') lines.push(`${ts} GOAL: ${e.text}`);
      else if (e.type === 'screenshot') lines.push(`${ts} [screenshot ${e.file}: ${e.label}]`);
      else lines.push(`${ts} ${e.type.toUpperCase()} ${JSON.stringify(Object.fromEntries(Object.entries(e).filter(([k]) => !['t', 'type', 'src'].includes(k))))}`);
    });
    fs.writeFileSync(path.join(OUT, 'transcript.txt'), lines.join('\n'));
    return summary;
  }

  // ---- play ----
  await readText('intro');
  await page.waitForTimeout(500);
  await shot(page, 'start');
  record('intro-done', {});

  let ending = false;
  for (const step of PLANS[EP]) {
    if (now() > MAX_MS) { record('timeout', {}); break; }
    if (step === 'KNOCK') {
      // Tap the nearest wall face beside the player.
      const w = await ev(`const p = s.player; for (let r = 10; r < 40; r += 2) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = p.x + dx * r, y = p.y + dy * r; if (s.map.isSolidAt(x, y)) return { x, y }; } return null;`);
      if (w) {
        const [sx, sy] = await toScreen(w.x, w.y);
        await tap(sx, sy);
        record('knock', w);
        await page.waitForTimeout(2200);
        await readText('knock');
      }
      continue;
    }
    if (step === 'LURE') {
      // Episode 10: run down toward the foyer, then run back up, until it follows.
      for (let round = 0; round < 6 && !ending; round++) {
        await ev('s.player.x = s.player.x;');
        const down = await ev(`const G = 8; return [{x: 288, y: 120}, {x: 288, y: 300}, {x: 288, y: 470}, {x: 288, y: 540}];`);
        let r = await walk(down, { run: true });
        if (r === 'ending') { ending = true; break; }
        await shot(page, `lure-${round}-foyer`);
        const up = [{ x: 288, y: 470 }, { x: 288, y: 300 }, { x: 288, y: 130 }, { x: 270, y: 60 }];
        r = await walk(up, { run: true });
        if (r === 'ending') { ending = true; break; }
        for (let w = 0; w < 30; w++) {
          await page.waitForTimeout(500);
          if (await ev('return !!s.flags.lured;')) break;
        }
        if (await ev('return !!s.flags.lured;')) {
          if ((await readText('finale')) === 'ending') ending = true;
          break;
        }
      }
      continue;
    }
    const r = await inspect(step);
    await saveLogs();
    if (r === 'ending') { ending = true; break; }
  }
  // Scripted endings pause in silence between lines; keep reading until
  // the episode really ends (or 40 seconds pass).
  for (let i = 0; i < 80 && !ending; i++) {
    const r = await readText('after-plan');
    ending = r === 'ending' || (await ev('return !!s.ending;'));
    if (!ending) await page.waitForTimeout(500);
  }
  await page.waitForTimeout(6500);
  await shot(page, 'final');

  const summary = await saveLogs();
  console.log(`episode ${EP}: ${JSON.stringify(summary)}`);
  await browser.close();
})().catch((e) => { console.error('BOT CRASH', e); process.exit(1); });
