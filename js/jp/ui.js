// Japanese learning UI. Screens:
//  #jp              menu (Today, Kanji & Vocab, Grammar, Reading, credits)
//  #jp/today        today's session: plan, shift check, streak, timer
//  #jp/vocab        kanji & word progress per level
//  #jp/grammar      grammar list; #jp/grammar/<id> one lesson (+ practice)
//  #jp/reading      book log and words added while reading
//  #jp/study/<review|vocab|grammar>  the study runner
import { cleanJp, rebase, answerNew, answerReview, logTime, markCleared, countNew, dueIds, readableCount, addReadWord, removeReadWord, addSession } from './progress.js';
import { dailyPlan, clash, freeGaps, streak, weekView, studyEvents, newQueue, isWeekday, studied, FINISH_BEFORE_DAYS } from './plan.js';
import { vocabQuestion, kindsFor, grammarDrill, drillCorrect, toHira } from './questions.js';
import { buildContent, itemFor as lookup, cardId } from './content.js';
import { makeSaver } from './saver.js';
import { dayName } from '../next.js';
import { expandEvents } from '../events.js';
import { addDays, parseDate } from '../pay.js';

const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayTokyo = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
const LEVELS = [5, 4, 3, 2];
const MIN = 60e3;
const SAMPLE_URL = 'https://www.jlpt.jp/e/samples/forlearners.html';

let data = null, jp = null, route = [];
let content = null, contentP = null;

// ---------- content ----------
function loadContent() {
  if (contentP) return contentP;
  const get = (f) => fetch(`data/jp/${f}`).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
  contentP = Promise.all([get('kanji.json'), ...LEVELS.map(l => get(`words-n${l}.json`)), ...LEVELS.map(l => get(`grammar-n${l}.json`))])
    .then(([kanji, w5, w4, w3, w2, g5, g4, g3, g2]) => {
      content = buildContent(kanji, [...w5, ...w4, ...w3, ...w2], [...g5, ...g4, ...g3, ...g2]);
      return content;
    })
    .catch((e) => { contentP = null; throw e; });
  return contentP;
}

const itemFor = (id) => lookup(content, id, jp.readWords);

// ---------- saving (batched, so phones don't upload on every tap) ----------
// Saves within 30 s of the first unsaved change at most. dirty = cards changed
// here since the last save, so another device's saves can be merged in.
const dirty = new Set();
const saver = makeSaver(() => { dirty.clear(); data.jp.set(jp); });
const flush = () => saver.flush();
function update(next, changedId) { jp = next; if (changedId) dirty.add(changedId); saver.touch(); }

// ---------- timer (counts up; logs minutes into today's log) ----------
const timer = { running: false, last: 0, tick: null };
function timerTick() {
  if (!timer.running) return;
  const now = Date.now();
  const gap = now - timer.last;
  if (gap >= MIN) {
    // A sleeping phone can leave a long gap: never count more than 2 minutes at once.
    update(logTime(jp, todayTokyo(), Math.min(gap, 2 * MIN)));
    timer.last = now;
  }
  const el = document.getElementById('jp-timer');
  if (el) el.textContent = fmtClock(todayMs() + (now - timer.last));
}
function todayMs() { return jp.log[todayTokyo()]?.ms || 0; }
const fmtClock = (ms) => { const m = Math.floor(ms / MIN); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
function setTimer(on) {
  if (on === timer.running) return;
  if (on) { timer.running = true; timer.last = Date.now(); timer.tick = setInterval(timerTick, 5000); }
  else {
    const gap = Date.now() - timer.last;
    if (gap > 5000) update(logTime(jp, todayTokyo(), Math.min(gap, 2 * MIN)));
    timer.running = false; clearInterval(timer.tick); flush();
  }
}

// ---------- helpers ----------
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 864e5);
const kindLabel = { reading: 'How is this read?', spelling: 'Which is the right kanji?', meaning: 'What does it mean?', word: 'Which word means this?' };

function todayNumbers() {
  const today = todayTokyo(), now = Date.now();
  const vocabLeft = newQueue(content.kanji, content.words, jp.cards).length;
  const grammarLeft = content.grammar.filter(g => !jp.cards[`g:${g.id}`]).length;
  const day = jp.log[today] || {};
  const due = dueIds(jp, now).filter(id => itemFor(id));
  const plan = dailyPlan({
    remainingVocab: vocabLeft + (day.nv || 0), remainingGrammar: grammarLeft + (day.ng || 0),
    dueNow: due.length, today, target: jp.settings.target,
  });
  return {
    today, due, vocabLeft, grammarLeft, plan,
    vocabToday: Math.max(0, Math.min(vocabLeft, plan.vocabNew - (day.nv || 0))),
    grammarToday: Math.max(0, Math.min(grammarLeft, plan.grammarNew - (day.ng || 0))),
  };
}

function occurrencesAround(today) {
  return expandEvents(data.events.list(), addDays(today, -120), addDays(today, 1));
}

// ---------- screens ----------
function menu() {
  const due = content ? dueIds(jp, Date.now()).filter(id => itemFor(id)).length : 0;
  app.innerHTML = `
    <h1>Japanese</h1>
    <a class="card chapter" href="#jp/today"><span class="tile-icon">📅</span><div class="grow"><div class="name">Today</div><div class="muted">Your 90-minute session</div></div>${due ? `<span class="badge">${due}</span>` : ''}</a>
    <a class="card chapter" href="#jp/vocab"><span class="tile-icon jp">字</span><div class="grow"><div class="name">Kanji &amp; Vocab</div><div class="muted">N5–N2 kanji and words, plus your own chapters</div></div></a>
    <a class="card chapter" href="#jp/grammar"><span class="tile-icon jp">文</span><div class="grow"><div class="name">Grammar</div><div class="muted">N5–N2 patterns with practice</div></div></a>
    <a class="card chapter" href="#jp/reading"><span class="tile-icon">📖</span><div class="grow"><div class="name">Reading</div><div class="muted">${esc(jp.settings.book.title)}</div></div></a>
    <p class="muted small">Kanji data: KANJIDIC (EDRDG, CC BY-SA 4.0) via kanji-data (MIT). Word lists: open-anki-jlpt-decks (MIT), based on tanos.co.uk by J. Waller. Grammar written for this site.</p>`;
}

function todayScreen() {
  const n = todayNumbers();
  const { today, plan } = n;
  const occ = occurrencesAround(today);
  const dow = parseDate(today).getUTCDay();
  const weekend = dow === 0 || dow === 6;
  let slot;
  if (isWeekday(today)) {
    const c = clash(occ, today);
    const gaps = freeGaps(occ, today);
    slot = c
      ? `<b class="warn">9:00–10:30 clashes with ${esc(c.title || (c.type === 'work' ? 'work' : c.type))} (${esc(c.start)}–${esc(c.end)}).</b> ${gaps.length ? `Free 90+ min: ${gaps.map(g => `${g.start}–${g.end}`).join(', ')}.` : 'No free 90 minutes today, and that\'s OK: it won\'t break your streak.'}`
      : '<b class="good">9:00–10:30 is free.</b> Study before class.';
  } else if (weekend) {
    const gaps = freeGaps(occ, today);
    slot = gaps.length ? `<b>Weekend.</b> Free 90+ min: ${gaps.map(g => `${g.start}–${g.end}`).join(', ')}.` : '<b>Weekend.</b> No free 90 minutes today. Rest is fine.';
  } else slot = '<b>Friday</b>: a day off from the plan. Studying still counts toward your streak.';

  const blocked = new Set();
  for (let d = addDays(today, -120); d < today; d = addDays(d, 1)) if (isWeekday(d) && clash(occ, d)) blocked.add(d);
  const st = streak(jp.log, today, blocked);
  const wk = weekView(jp.log, today);
  const total = content.kanji.length + content.words.length;
  const daysLeft = daysBetween(today, jp.settings.target);
  const hasStudyEvents = data.events.list().some(e => String(e.id).startsWith('jp-study-'));
  const doneToday = studied(jp.log[today]);

  app.innerHTML = `
    <h1>Today</h1>
    <div class="card">${slot}${hasStudyEvents ? '' : '<button id="addev" class="primary block" style="margin-top:12px">Put study time in my Schedule</button><div class="muted small center" style="margin-top:6px">Every Mon–Thu, 9:00–10:30</div>'}</div>
    <div class="card jp-motiv">
      <div class="row"><div class="grow"><div class="big-num">🔥 ${st}</div><div class="muted">study ${st === 1 ? 'day' : 'days'} in a row${doneToday ? ' · today done ✓' : ''}</div></div>
        <div class="weekdots" title="This week">${['M', 'T', 'W', 'T'].map((d, i) => `<span class="wd ${wk.dots[i] ? 'on' : ''}">${d}</span>`).join('')}${'<span class="star">★</span>'.repeat(wk.stars)}</div></div>
      <p class="muted" style="margin:10px 0 0">You can now read <b>${readableCount(jp)}</b> of ${total} N5–N2 kanji &amp; words.</p>
      <p class="muted small" style="margin:6px 0 0">A day counts after 30 minutes, or once you've done all your reviews. Just looking around doesn't count.</p>
    </div>
    <div class="card">
      <div class="row"><div class="grow"><b>Session timer</b><div class="muted small">Counts up, no sound. Stop whenever you like: every answer is saved.</div></div>
        <div class="big-num" id="jp-timer">${fmtClock(todayMs())}</div></div>
      <button id="tmr" class="block ${timer.running ? '' : 'primary'}" style="margin-top:10px">${timer.running ? 'Pause' : 'Start session'}</button>
    </div>
    <h2>${dow === 5 ? 'If you want to study today' : 'Do these in order'}</h2>
    <a class="card chapter" href="#jp/study/review"><span class="badge ${n.due.length ? '' : 'ok'}">${n.due.length}</span><div class="grow"><div class="name">1 · Reviews <span class="muted">~25 min</span></div><div class="muted">${n.due.length ? 'Things you learned before' : 'Nothing to review right now'}</div></div></a>
    <a class="card chapter" href="#jp/study/vocab"><span class="badge ${n.vocabToday ? '' : 'ok'}">${n.vocabToday}</span><div class="grow"><div class="name">2 · New kanji &amp; words <span class="muted">~20 min</span></div><div class="muted">${n.vocabLeft} left in total</div></div></a>
    <a class="card chapter" href="#jp/study/grammar"><span class="badge ${n.grammarToday ? '' : 'ok'}">${n.grammarToday}</span><div class="grow"><div class="name">3 · New grammar <span class="muted">~15 min</span></div><div class="muted">${n.grammarLeft} of ${content.grammar.length} left</div></div></a>
    <a class="card chapter" href="#jp/reading"><span class="tile-icon">📖</span><div class="grow"><div class="name">4 · Reading <span class="muted">~30 min</span></div><div class="muted">${esc(jp.settings.book.title)}${jp.settings.book.page ? `, page ${jp.settings.book.page}` : ''}. Extra time goes here.</div></div></a>
    ${daysLeft <= FINISH_BEFORE_DAYS && daysLeft >= 0 ? `<div class="card"><b>Test in ${plural(daysLeft, 'day')}.</b> Do the official JLPT sample questions: <a class="small" href="${SAMPLE_URL}" target="_blank" rel="noopener">jlpt.jp samples</a>.</div>` : ''}
    <div class="card">
      <div class="muted">${daysLeft >= 0 ? `${plural(daysLeft, 'day')} to the test` : '<span class="warn">The test date has passed. Set your next test date below to plan new items again.</span>'} · all new material done by ${dayName(plan.endNew)}${plan.vocabNew === 0 && n.vocabLeft ? ' · <span class="warn">many reviews due, so no new items today</span>' : ''}</div>
      <label for="target">Test date</label>
      <input id="target" type="date" value="${esc(jp.settings.target)}">
    </div>
    ${hasStudyEvents ? '<p class="muted small">✓ Your study time (Mon–Thu 9:00–10:30) is in your Schedule.</p>' : ''}`;

  app.querySelector('#tmr').onclick = () => { setTimer(!timer.running); todayScreen(); };
  app.querySelector('#target').onchange = (e) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) { update({ ...jp, settings: { ...jp.settings, target: e.target.value } }); flush(); todayScreen(); }
  };
  app.querySelector('#addev')?.addEventListener('click', () => {
    for (const ev of studyEvents(today, jp.settings.target > today ? jp.settings.target : addDays(today, 365))) data.events.put(ev);
    setTimeout(todayScreen, 300);
  });
}

function vocabScreen() {
  const rows = LEVELS.map(l => {
    const ks = content.kanji.filter(k => k.level === l), ws = content.words.filter(w => w.level === l);
    const seenK = ks.filter(k => jp.cards[`k:${k.k}`]).length, seenW = ws.filter(w => jp.cards[`w:${w.w}|${w.r}`]).length;
    const pct = Math.round(100 * (seenK + seenW) / (ks.length + ws.length));
    return `<div class="card"><div class="row"><b class="grow">N${l}</b><span class="muted">${pct}%</span></div>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <div class="muted small">Kanji ${seenK}/${ks.length} · Words ${seenW}/${ws.length}</div></div>`;
  }).join('');
  app.innerHTML = `
    <h1>Kanji &amp; Vocab</h1>
    <a class="btn primary block" href="#jp/study/vocab">Study new kanji &amp; words</a>
    ${rows}
    <a class="card chapter" href="#kanji"><span class="tile-icon jp">漢字</span><div class="grow"><div class="name">My chapters</div><div class="muted">Your own kanji lists (e.g. from a textbook)</div></div></a>`;
}

const gStatus = (g) => { const c = jp.cards[`g:${g.id}`]; return !c ? 'new' : c.step >= 5 ? 'known' : 'learning'; };

function grammarList() {
  const open = LEVELS.find(l => content.grammar.some(g => g.level === l && gStatus(g) === 'new'));
  app.innerHTML = `<h1>Grammar</h1>
    <a class="btn primary block" href="#jp/study/grammar">Study new grammar</a>
    <p class="muted small">○ not studied · ◐ learning · ● known. Tap any one to read it.</p>
    ${LEVELS.map(l => {
      const list = content.grammar.filter(g => g.level === l);
      const known = list.filter(g => gStatus(g) !== 'new').length;
      return `<details class="level" ${l === open ? 'open' : ''}><summary>N${l} · ${known} of ${list.length} studied</summary>` + list.map(g => `
        <a class="card chapter" href="#jp/grammar/${esc(g.id)}"><span class="status">${{ new: '○', learning: '◐', known: '●' }[gStatus(g)]}</span>
        <div class="grow"><div class="name jp">${esc(g.pattern)}</div><div class="muted">${esc(g.meaning)}</div></div></a>`).join('') + '</details>';
    }).join('')}`;
}

function lessonHtml(g) {
  return `<div class="card"><div class="muted small">N${g.level}</div><div class="prompt text jp" style="text-align:left;margin:4px 0 8px">${esc(g.pattern)}</div>
    <div><b>${esc(g.meaning)}</b></div><div class="muted jp" style="margin:6px 0">${esc(g.form)}</div><p>${esc(g.explain)}</p>
    ${g.examples.map(e => `<div class="word"><div class="grow"><div class="jp" style="font-size:18px">${esc(e.ja)}</div><div class="meaning">${esc(e.en)}</div></div></div>`).join('')}
    ${g.link ? `<p><a class="small" href="${esc(g.link)}" target="_blank" rel="noopener">More detail</a></p>` : ''}</div>`;
}

function lessonScreen(id) {
  const g = content.gmap.get(`g:${id}`);
  if (!g) { location.replace('#jp/grammar'); return; }
  app.innerHTML = `${lessonHtml(g)}<button id="prac" class="primary block">Practice (not graded)</button><div id="drill"></div>`;
  app.querySelector('#prac').onclick = () => {
    let i = 0;
    const next = () => {
      const area = app.querySelector('#drill');
      if (i >= g.drills.length) { area.innerHTML = '<p class="center good">All drills done.</p>'; return; }
      runDrill(area, grammarDrill(g.drills[i++]), () => {
        area.insertAdjacentHTML('beforeend', `<button class="primary block nxd">${i < g.drills.length ? 'Next drill' : 'Finish'}</button>`);
        area.querySelector('.nxd').onclick = next;
      }, true);
    };
    next();
  };
}

function readingScreen() {
  const b = jp.settings.book;
  const pct = b.pages ? Math.min(100, Math.round(100 * b.page / b.pages)) : 0;
  const words = [...jp.readWords].reverse();
  app.innerHTML = `
    <h1>Reading</h1>
    <div class="card">
      <div class="row"><div class="grow"><div class="name jp" style="font-size:20px">${esc(b.title)}</div>
        <div class="muted">${b.pages ? `Page ${b.page} of ${b.pages}` : `${b.page ? `Page ${b.page}` : 'Not started yet'}`}</div></div><div class="big-num">${b.pages ? pct + '%' : ''}</div></div>
      ${b.pages ? `<div class="progress"><div style="width:${pct}%"></div></div>` : ''}
      <details><summary class="${b.pages ? 'muted small' : ''}">${b.pages ? 'Change book' : 'Set how many pages the book has'}</summary>
        <label for="bt">Title</label><input id="bt" value="${esc(b.title)}">
        <label for="bp">Total pages</label><input id="bp" type="number" min="0" inputmode="numeric" value="${b.pages || ''}">
        <button id="bsave" class="block" style="margin-top:10px">Save</button></details>
    </div>
    <h2>Log today's reading</h2>
    <div class="card">
      <div class="two three" style="margin-top:0"><div><label for="sf">From page</label><input id="sf" type="number" inputmode="numeric" value="${b.page || 1}"></div>
        <div><label for="st">To page</label><input id="st" type="number" inputmode="numeric"></div>
        <div><label for="sm">Minutes</label><input id="sm" type="number" inputmode="numeric" value="30"></div></div>
      <button id="slog" class="primary block" style="margin-top:12px">Save reading session</button>
    </div>
    <h2>Add a word you couldn't read</h2>
    <p class="muted small">It comes back in your reviews. For common words, the reading and meaning fill in by themselves.</p>
    <div class="card">
      <label for="ww">Word as written</label><input id="ww" class="jp" placeholder="e.g. 箒" autocomplete="off">
      <div class="two" style="margin-top:0"><div><label for="wr">Reading</label><input id="wr" class="jp" placeholder="ほうき" autocomplete="off"></div>
        <div><label for="wp">Page</label><input id="wp" type="number" inputmode="numeric" value="${b.page || ''}"></div></div>
      <label for="wm">Meaning</label><input id="wm" placeholder="broom" autocomplete="off">
      <div id="whint" class="muted small"></div>
      <button id="wadd" class="primary block" style="margin-top:12px">Add to my reviews</button>
    </div>
    ${words.length ? `<h2>Your reading words (${words.length})</h2><div class="card">${words.map(w => `
      <div class="word"><div class="grow"><span class="word-w">${esc(w.w)}</span> <span class="word-r">${esc(w.r)}</span><div class="meaning">${esc(w.m)}${w.page ? ` · p.${w.page}` : ''}</div></div>
      <button class="link danger" data-w="${esc(w.w)}" data-r="${esc(w.r)}" aria-label="Remove">✕</button></div>`).join('')}</div>` : ''}
    ${jp.sessions.length ? `<h2>Recent sessions</h2><div class="card">${jp.sessions.slice(-5).reverse().map(s => `<div class="muted">${esc(s.date)}: p.${s.from}–${s.to}, ${s.min} min</div>`).join('')}</div>` : ''}`;

  const $ = (s) => app.querySelector(s);
  $('#bsave').onclick = () => {
    const pages = Math.max(0, Math.floor(Number($('#bp').value) || 0));
    update({ ...jp, settings: { ...jp.settings, book: { ...b, title: $('#bt').value.trim() || b.title, pages } } }); flush(); readingScreen();
  };
  $('#slog').onclick = () => {
    const from = Number($('#sf').value), to = Number($('#st').value), min = Number($('#sm').value);
    if (!(to > 0) || !(from > 0) || to < from) { $('#st').focus(); return; }
    let s = addSession(jp, { date: todayTokyo(), from, to, min: Math.max(0, min || 0) });
    if (min > 0) s = logTime(s, todayTokyo(), Math.min(min, 600) * MIN);
    update(s); flush(); readingScreen();
  };
  let filled = null; // what the lookup put in, so it can be taken back out
  $('#ww').oninput = () => {
    const hit = content.byWritten.get($('#ww').value.trim());
    if (hit) { $('#wr').value = hit.r; $('#wm').value = hit.m; filled = hit; $('#whint').textContent = `Found in the N${hit.level} word list.`; return; }
    if (filled && $('#wr').value === filled.r && $('#wm').value === filled.m) { $('#wr').value = ''; $('#wm').value = ''; }
    filled = null;
    $('#whint').textContent = '';
  };
  $('#wadd').onclick = () => {
    const w = $('#ww').value.trim(), r = toHira($('#wr').value.trim());
    if (!w) { $('#ww').focus(); return; }
    if (!r || /[|\s]/.test(w + r)) { $('#wr').focus(); return; }
    update(addReadWord(jp, { w, r, m: $('#wm').value, page: Number($('#wp').value) || 0 }, Date.now())); flush(); readingScreen();
    app.querySelector('#ww').focus();
  };
  app.querySelectorAll('button[data-w]').forEach(btn => btn.onclick = () => {
    if (!confirm(`Remove ${btn.dataset.w}?`)) return;
    update(removeReadWord(jp, btn.dataset.w, btn.dataset.r)); flush(); readingScreen();
  });
}

// ---------- study runner ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function infoHtml(item) {
  if (item.k) {
    return `<div class="kanji-head"><span class="big">${esc(item.k)}</span><div class="grow">
      <div class="jp">${esc(item.on.join('・'))}${item.on.length && item.kun.length ? ' / ' : ''}${esc(item.kun.map(r => r.replace(/[.\-]/g, '')).join('・'))}</div>
      <div class="muted">${esc(item.meanings.join(', '))}</div></div></div>`;
  }
  return `<div class="flip-back"><div class="big">${esc(item.w)}</div><div class="word-r">${esc(item.r)}</div><div class="muted">${esc(item.m)}</div></div>`;
}

function study(mode) {
  const now = Date.now(), today = todayTokyo();
  let queue;
  if (mode === 'review') queue = dueIds(jp, now).map(itemFor).filter(Boolean);
  else if (mode === 'vocab') queue = newQueue(content.kanji, content.words, jp.cards).slice(0, todayNumbers().vocabToday);
  else queue = content.grammar.filter(g => !jp.cards[`g:${g.id}`]).slice(0, todayNumbers().grammarToday).map(g => ({ ...g, gid: `g:${g.id}` }));
  let total = queue.length;
  let done = 0, right = 0;
  setTimer(true);

  const finish = () => {
    // Opening an empty review doesn't make it a study day.
    if (done > 0 && dueIds(jp, Date.now()).filter(id => itemFor(id)).length === 0) update(markCleared(jp, today));
    flush();
    const extra = mode === 'review' ? '' : `<button id="more" class="block">5 more</button>`;
    app.innerHTML = `<section class="card hero"><div class="count">${total ? '✓' : '—'}</div>
      <p>${total ? `${right} of ${total} right.` : mode === 'review' ? 'No reviews due right now.' : 'Nothing new planned for today. Reviews and reading are the best use of your time.'}</p>
      <a class="btn primary block" href="#jp/today">Back to Today</a>${extra}</section>`;
    app.querySelector('#more')?.addEventListener('click', () => {
      const more = mode === 'vocab' ? newQueue(content.kanji, content.words, jp.cards).slice(0, 5)
        : content.grammar.filter(g => !jp.cards[`g:${g.id}`]).slice(0, 5).map(g => ({ ...g, gid: `g:${g.id}` }));
      if (!more.length) return;
      queue = more; total = more.length; done = 0; right = 0; next(more.length);
    });
  };

  const header = (n) => `<div class="progress"><div style="width:${Math.round(100 * done / Math.max(1, n))}%"></div></div>`;

  const next = (n = total) => {
    if (!queue.length) { finish(); return; }
    const item = queue.shift();
    const isNew = mode !== 'review';
    const id = cardId(item);
    const record = (ok) => {
      if (ok) right++;
      const t = Date.now();
      let s = isNew ? answerNew(jp, id, ok, t) : answerReview(jp, id, ok, t);
      if (isNew) s = countNew(s, today, id.startsWith('g:') ? 'ng' : 'nv');
      update(s, id); done++;
    };

    if (id.startsWith('g:')) {
      const g = content.gmap.get(id) || item;
      const drill = grammarDrill(isNew ? (g.drills.find(d => d.type === 'choice') || g.drills[0]) : pick(g.drills));
      app.innerHTML = `${header(n)}<div class="q-label">${isNew ? 'New grammar: try it first' : 'Grammar review'} · N${g.level}</div><div id="drill"></div><div id="after"></div>`;
      runDrill(app.querySelector('#drill'), drill, (ok) => {
        record(ok);
        const after = app.querySelector('#after');
        if (ok && isNew) {
          after.innerHTML = `<p class="verdict good center">Known: next check in 7 days.</p><details><summary class="muted small">Show the lesson anyway</summary>${lessonHtml(g)}</details><button id="nx" class="primary block">Next</button>`;
        } else if (ok) {
          after.innerHTML = `<button id="nx" class="primary block">Next</button>`;
        } else {
          after.innerHTML = `${lessonHtml(g)}<button id="nx" class="primary block">Got it, next</button>`;
        }
        after.querySelector('#nx').onclick = () => next(n);
      });
      return;
    }

    const kind = pick(kindsFor(item));
    const q = vocabQuestion(item, content.pool, kind);
    const promptJp = kind !== 'word';
    app.innerHTML = `${header(n)}<div class="q-label">${isNew ? 'New: do you know it?' : 'Review'} · ${item.level ? `N${item.level}` : 'from your book'} · ${kindLabel[kind]}</div>
      <div class="prompt ${promptJp ? '' : 'text'}">${esc(q.prompt)}</div>
      <div class="choices">${q.choices.map((c, i) => `<button class="choice ${kind === 'meaning' ? 'text' : ''}" data-i="${i}">${esc(c)}</button>`).join('')}</div>
      ${isNew ? '<button id="idk" class="link block">I don\'t know</button>' : ''}<div id="after"></div>`;
    const answer = (ok, chosen) => {
      app.querySelectorAll('.choice').forEach(b => {
        b.disabled = true;
        if (q.choices[b.dataset.i] === q.answer) b.classList.add('right');
        else if (b === chosen) b.classList.add('wrong');
      });
      app.querySelector('#idk')?.remove();
      record(ok);
      const after = app.querySelector('#after');
      if (ok && isNew) { after.innerHTML = '<p class="verdict good center">Known: next check in 7 days.</p>'; setTimeout(() => next(n), 700); return; }
      after.innerHTML = `<div class="card feedback">${ok ? '<p class="verdict good">Right.</p>' : '<p class="verdict bad">Not quite. Here it is:</p>'}${infoHtml(item)}</div><button id="nx" class="primary block">Next</button>`;
      after.querySelector('#nx').onclick = () => next(n);
      if (ok) setTimeout(() => { if (app.contains(after)) next(n); }, 900);
    };
    app.querySelectorAll('.choice').forEach(btn => btn.onclick = () => answer(q.choices[btn.dataset.i] === q.answer, btn));
    app.querySelector('#idk')?.addEventListener('click', () => answer(false, null));
  };
  next();
}

// Choice, order (★ like the test) or build-a-sentence drill. done(ok) is called once.
function runDrill(area, d, done, practice = false) {
  if (d.type === 'choice') {
    const [a, b] = d.prompt.split('＿＿');
    area.innerHTML = `<div class="prompt text jp g-q">${esc(a)}<span class="blank">＿＿</span>${esc(b ?? '')}</div>
      <div class="choices">${d.choices.map((c, i) => `<button class="choice" data-i="${i}">${esc(c)}</button>`).join('')}</div>`;
    area.querySelectorAll('.choice').forEach(btn => btn.onclick = () => {
      const ok = d.choices[btn.dataset.i] === d.answer;
      area.querySelectorAll('.choice').forEach(x => {
        x.disabled = true;
        if (d.choices[x.dataset.i] === d.answer) x.classList.add('right'); else if (x === btn) x.classList.add('wrong');
      });
      area.querySelector('.blank').textContent = d.answer;
      if (practice) area.insertAdjacentHTML('beforeend', `<p class="verdict ${ok ? 'good' : 'bad'} center">${ok ? 'Right' : 'Answer: ' + esc(d.answer)}</p>`);
      done(ok);
    });
    return;
  }
  const placed = [];
  const draw = () => {
    const slots = d.answer.map((_, i) => {
      const t = placed[i];
      const star = d.type === 'order' && i === d.star ? '<span class="starmark">★</span>' : '';
      return `<button class="slot ${t === undefined ? 'empty' : ''}" data-slot="${i}">${star}${t === undefined ? '' : esc(d.tiles[t])}</button>`;
    }).join('');
    area.innerHTML = `${d.type === 'build' ? `<div class="q-label">Build the sentence</div><div class="prompt text">${esc(d.en)}</div>` : '<div class="q-label">Put the pieces in order (★ is the answer on the test)</div>'}
      <div class="sentence jp">${esc(d.before || '')}${slots}${esc(d.after || '')}</div>
      <div class="pieces">${d.tiles.map((t, i) => `<button class="piece jp" data-t="${i}" ${placed.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
      <button id="chk" class="primary block" ${placed.filter(x => x !== undefined).length === d.answer.length ? '' : 'disabled'}>Check</button>`;
    area.querySelectorAll('.piece').forEach(b => b.onclick = () => {
      const free = d.answer.findIndex((_, i) => placed[i] === undefined);
      if (free >= 0) { placed[free] = Number(b.dataset.t); draw(); }
    });
    area.querySelectorAll('.slot').forEach(b => b.onclick = () => { placed[Number(b.dataset.slot)] = undefined; draw(); });
    area.querySelector('#chk').onclick = () => {
      const got = placed.map(i => d.tiles[i]);
      const ok = drillCorrect(d, got);
      const shown = ok ? got : d.answer;
      area.innerHTML = `<div class="sentence jp done">${esc(d.before || '')}${shown.map((p, i) => `<span class="slot ${d.type === 'order' && !ok && i === d.star ? 'starred' : ''}">${esc(p)}</span>`).join('')}${esc(d.after || '')}</div>
        <p class="verdict ${ok ? 'good' : 'bad'} center">${ok ? 'Right' : 'Not quite. The correct order is shown above.'}</p>`;
      done(ok);
    };
  };
  draw();
}

// ---------- mount / route ----------
function render() {
  const [screen, arg] = route;
  if (!content) {
    app.innerHTML = '<p class="muted center" style="margin-top:40px">Loading Japanese…</p>';
    loadContent().then(render).catch(() => { app.innerHTML = '<section class="card hero"><p>Couldn\'t load the study data. Check your connection and reload.</p></section>'; });
    return;
  }
  if (!screen) menu();
  else if (screen === 'today') todayScreen();
  else if (screen === 'vocab') vocabScreen();
  else if (screen === 'grammar') (arg ? lessonScreen(arg) : grammarList());
  else if (screen === 'reading') readingScreen();
  else if (screen === 'study' && ['review', 'vocab', 'grammar'].includes(arg)) study(arg);
  else location.replace('#jp');
}

export function mountJp(d) {
  data = d;
  jp = cleanJp(data.jp.get());
  data.jp.onChange((s) => {
    // Unsaved changes here: keep the other device's progress and re-apply ours.
    jp = saver.pending() ? rebase(s, jp, dirty) : s;
    if (location.hash.startsWith('#jp') && !location.hash.startsWith('#jp/study') && (route[0] !== 'reading')) render();
  });
  data.events.onChange(() => { if (route[0] === 'today' && location.hash.startsWith('#jp/today')) render(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { timerTick(); flush(); } });
  window.addEventListener('pagehide', flush);
}

export function routeJp(parts = []) {
  route = parts.map(p => { try { return decodeURIComponent(p); } catch { return ''; } });
  render();
}

export function leaveJp() { setTimer(false); flush(); }
