// Kanji tool UI. Screens: #kanji, #kanji/add, #kanji/chapter/<id>, #kanji/study[/<id>[/all]].
// main.js owns routing and calls mountKanji(data) once, then routeKanji(parts).
import { parseKanji, fetchKanji } from './lookup.js';
import {
  addChapter, addKanjiToChapter, removeChapter, removeWord, addWord,
  recordAnswer, dueCards, allItems, exportJSON, importJSON,
} from './store.js';
import { makeQuestion, pickKind, cleanReading } from './quiz.js';
import { isDue } from './srs.js';

const app = document.getElementById('app');
const SESSION_SIZE = 20;
let data = null;
let state = null;
const failedLookups = {}; // chapterId -> [kanji] (in memory; shown with Retry)
const LAST_EXPORT_KEY = 'kanjiReview.lastExport';

// Safari deletes site data after 7 days without a visit unless the site is
// on the Home Screen; ask browsers to keep our storage where supported.
navigator.storage?.persist?.().catch(() => {});
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function commit(next) {
  state = next;
  data.kanji.set(next);
}

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chapterById = (id) => state.chapters.find(c => c.id === id);

function fmtIn(ms) {
  if (ms <= 60e3) return 'now';
  const m = Math.round(ms / 60e3);
  if (m < 60) return `in ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `in ${h} h`;
  const d = Math.round(h / 24);
  return `in ${d} day${d === 1 ? '' : 's'}`;
}

function nextDueIn(chapterId) {
  const now = Date.now();
  const dues = allItems(state)
    .filter(x => !chapterId || x.item.chapterId === chapterId)
    .map(x => state.cards[x.cardId]?.due ?? now);
  return dues.length ? Math.max(0, Math.min(...dues) - now) : null;
}

let toastTimer;
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.append(el); }
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

function lastExportText() {
  const t = Number(localStorage.getItem(LAST_EXPORT_KEY));
  if (!t) return 'never';
  const d = Math.floor((Date.now() - t) / 864e5);
  return d === 0 ? 'today' : `${d} day${d === 1 ? '' : 's'} ago`;
}

const readingsLine = (k) => [...k.on, ...k.kun.map(cleanReading)].join('・');

// Look up kanji 3 at a time; onEach(k, result|null, error|null).
async function lookupAll(list, onEach) {
  const ok = [], failed = [];
  let i = 0;
  async function worker() {
    while (i < list.length) {
      const k = list[i++];
      try { const r = await fetchKanji(k); ok.push(r); onEach(k, r, null); }
      catch (e) { failed.push(k); onEach(k, null, e); }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  ok.sort((a, b) => list.indexOf(a.kanji) - list.indexOf(b.kanji));
  return { ok, failed };
}

// ---------- screens ----------
function renderHome() {
  const now = Date.now();
  const due = dueCards(state, now).length;
  const next = nextDueIn();
  const chapters = [...state.chapters].reverse();
  app.innerHTML = `
    <section class="card hero">
      <div class="count">${due}</div>
      <div class="muted">${due ? 'cards due now' : state.chapters.length ? `nothing due · next review ${esc(fmtIn(next ?? 0))}` : 'add your first chapter to start'}</div>
      <p><a class="btn primary block" href="#kanji/study" ${due ? '' : 'aria-disabled="true" style="pointer-events:none;opacity:.5"'}>Start review</a></p>
    </section>
    <a class="btn block" href="#kanji/add">+ Add chapter</a>
    ${chapters.length ? '<h2>Chapters</h2>' : ''}
    ${chapters.map(c => {
      const n = dueCards(state, now, c.id).length;
      return `<a class="card chapter" href="#kanji/chapter/${esc(c.id)}">
        <div class="grow"><div class="name">${esc(c.name)}</div>
        <div class="muted jp">${esc(c.kanji.map(k => k.kanji).join(' ')) || '—'}</div></div>
        <span class="badge ${n ? '' : 'ok'}">${n || '✓'}</span></a>`;
    }).join('')}
    ${data.mode === 'local' && isIOS && !isStandalone && state.chapters.length ? `<div class="card"><b>iPhone tip:</b> tap <b>Share → Add to Home Screen</b> and open the app from there.
      Otherwise Safari may delete your progress if you don't visit for 7 days.</div>` : ''}
    <h2>Backup</h2>
    <p class="muted">${data.mode === 'cloud' ? 'Your progress is synced to your Google account. Export makes an extra copy.' : 'Your progress is saved on this device only. Export a backup to move it to another device.'}
      ${state.chapters.length ? `Last backup: ${esc(lastExportText())}.` : ''}</p>
    <div class="row">
      <button id="export" class="grow">Export</button>
      <button id="import" class="grow">Import</button>
      <input id="importFile" type="file" accept="application/json,.json" class="hidden">
    </div>`;
  app.querySelector('#export').onclick = async () => {
    const name = `kanji-review-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([exportJSON(state)], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Kanji Review backup' });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      localStorage.setItem(LAST_EXPORT_KEY, String(Date.now()));
      renderHome();
    } catch (e) {
      if (e.name !== 'AbortError') toast('Export failed');
    }
  };
  const file = app.querySelector('#importFile');
  app.querySelector('#import').onclick = () => file.click();
  file.onchange = async () => {
    try {
      const next = importJSON(await file.files[0].text());
      if (confirm('Replace everything on this device with this backup?')) { commit(next); renderHome(); toast('Backup imported'); }
    } catch (e) { toast(e.message || 'Could not read that file'); }
  };
}

function renderAdd() {
  app.innerHTML = `
    <h1>Add chapter</h1>
    <label for="name">Name</label>
    <input id="name" placeholder="e.g. Week 2 Day 3" value="Chapter ${state.chapters.length + 1}">
    <label for="kanji">Kanji</label>
    <textarea id="kanji" placeholder="依頼損蓄…" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
    <p class="muted">Paste or type the kanji. Spaces, kana and punctuation are ignored.</p>
    <p id="found" class="muted"></p>
    <button id="go" class="primary block" disabled>Look up</button>
    <div id="progress"></div>`;
  const input = app.querySelector('#kanji'), go = app.querySelector('#go'), found = app.querySelector('#found');
  input.oninput = () => {
    const ks = parseKanji(input.value);
    found.textContent = ks.length ? `${ks.length} kanji: ${ks.join(' ')}` : '';
    go.disabled = !ks.length;
  };
  go.onclick = async () => {
    const ks = parseKanji(input.value);
    const name = app.querySelector('#name').value.trim() || `Chapter ${state.chapters.length + 1}`;
    go.disabled = true; go.textContent = 'Looking up…';
    const prog = app.querySelector('#progress');
    prog.innerHTML = `<div class="card">${ks.map(k => `<div class="row" data-k="${esc(k)}"><span class="status">⏳</span><span class="jp" style="font-size:22px">${esc(k)}</span><span class="grow muted"></span></div>`).join('')}</div>`;
    const { ok, failed } = await lookupAll(ks, (k, r, e) => {
      const row = prog.querySelector(`[data-k="${CSS.escape(k)}"]`);
      row.querySelector('.status').textContent = r ? '✓' : '✕';
      row.querySelector('.grow').textContent = r ? `${r.words.length} words` : 'failed';
      if (!r) row.querySelector('.grow').classList.add('err');
    });
    if (!ok.length) {
      go.disabled = false; go.textContent = 'Try again';
      toast(navigator.onLine ? 'The dictionary did not answer. Try again.' : 'You are offline. Connect and try again.');
      return;
    }
    commit(addChapter(state, name, ok, Date.now()));
    const id = state.chapters[state.chapters.length - 1].id;
    if (failed.length) failedLookups[id] = failed;
    location.hash = `#kanji/chapter/${id}`;
  };
  input.focus();
}

function renderChapter(id) {
  const ch = chapterById(id);
  if (!ch) { location.hash = '#kanji'; return; }
  const now = Date.now();
  const due = dueCards(state, now, id).length;
  const total = allItems(state).filter(x => x.item.chapterId === id).length;
  const failed = failedLookups[id] || [];
  app.innerHTML = `
    <h1>${esc(ch.name)}</h1>
    <div class="row">
      <a class="btn primary grow" href="#kanji/study/${esc(id)}" ${due ? '' : 'aria-disabled="true" style="pointer-events:none;opacity:.5"'}>Review (${due} due)</a>
      <a class="btn grow" href="#kanji/study/${esc(id)}/all">Cram all ${total}</a>
    </div>
    <p class="muted">${due ? '' : `Next review ${esc(fmtIn(nextDueIn(id) ?? 0))}. `}“Cram” drills every card now; it only changes the schedule for cards you miss.</p>
    ${failed.length ? `<div class="card"><span class="err">Could not look up:</span> <span class="jp">${esc(failed.join(' '))}</span>
      <button id="retry" class="block" style="margin-top:8px">Retry</button></div>` : ''}
    ${ch.kanji.map(k => `
      <section class="card" data-k="${esc(k.kanji)}">
        <div class="kanji-head"><div class="big jp">${esc(k.kanji)}</div>
          <div class="grow"><div class="jp">${esc(readingsLine(k))}</div><div class="muted">${esc(k.meanings.slice(0, 3).join(', '))}</div></div></div>
        ${k.words.map(w => `
          <div class="word"><div class="grow"><span class="word-w">${esc(w.written)}</span> <span class="word-r">${esc(w.reading)}</span>
            <div class="meaning">${esc(w.meaning)}</div></div>
            <button class="link del" data-w="${esc(w.written)}" aria-label="Remove ${esc(w.written)}">✕</button></div>`).join('')}
        ${k.words.length ? '' : '<p class="muted">No common words found — you will be quizzed on the kanji itself.</p>'}
        <button class="link addw">+ Add a word</button>
        <form class="addform hidden">
          <input name="written" placeholder="Word (e.g. ${esc(k.kanji)}…)" required>
          <input name="reading" placeholder="Reading in hiragana" required style="margin-top:6px">
          <input name="meaning" placeholder="Meaning" required style="margin-top:6px">
          <button class="primary block" style="margin-top:8px">Add</button>
        </form>
      </section>`).join('')}
    <button id="delete" class="link danger block">Delete chapter</button>`;

  app.querySelectorAll('section[data-k]').forEach(sec => {
    const k = sec.dataset.k;
    sec.querySelectorAll('.del').forEach(b => b.onclick = () => {
      commit(removeWord(state, id, k, b.dataset.w, Date.now()));
      renderChapter(id);
    });
    const form = sec.querySelector('.addform');
    sec.querySelector('.addw').onclick = () => { form.classList.toggle('hidden'); form.written.focus(); };
    form.onsubmit = (e) => {
      e.preventDefault();
      const word = { written: form.written.value.trim(), reading: form.reading.value.trim(), meaning: form.meaning.value.trim() };
      if (!word.written || !word.reading) return;
      commit(addWord(state, id, k, word, Date.now()));
      renderChapter(id);
    };
  });
  const retry = app.querySelector('#retry');
  if (retry) retry.onclick = async () => {
    retry.disabled = true; retry.textContent = 'Looking up…';
    const { ok, failed: still } = await lookupAll(failed, () => {});
    if (ok.length) commit(addKanjiToChapter(state, id, ok, Date.now()));
    if (still.length) { failedLookups[id] = still; toast('Some kanji still failed'); } else delete failedLookups[id];
    renderChapter(id);
  };
  app.querySelector('#delete').onclick = () => {
    if (confirm(`Delete “${ch.name}” and its progress?`)) { commit(removeChapter(state, id)); location.hash = '#kanji'; }
  };
}

// ---------- study ----------
const LABELS = {
  reading: 'How do you read this?',
  word: 'Which word is read like this?',
  meaning: 'Which word means this?',
  flip: 'Say the reading and meaning, then check.',
};

function renderStudy(chapterId, cram) {
  const now = Date.now();
  let queue;
  if (cram) {
    queue = allItems(state).filter(x => x.item.chapterId === chapterId);
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
  } else {
    queue = dueCards(state, now, chapterId).slice(0, SESSION_SIZE);
  }
  if (!queue.length) { location.hash = chapterId ? `#kanji/chapter/${chapterId}` : '#kanji'; return; }
  const pool = allItems(state).map(x => x.item);
  const total = queue.length;
  let done = 0, right = 0;
  const missedOnce = new Set();

  function answer(entry, correct) {
    const card = state.cards[entry.cardId];
    // Cram: a correct answer on a card that isn't due leaves its schedule alone.
    if (card && (!cram || !correct || isDue(card, Date.now()))) commit(recordAnswer(state, entry.cardId, correct, Date.now()));
    if (correct) {
      done++;
      if (!missedOnce.has(entry.cardId)) right++;
    } else {
      missedOnce.add(entry.cardId);
      queue.splice(Math.min(queue.length, 3), 0, entry); // see it again soon
    }
  }

  function feedbackHTML(item, correct) {
    const k = item.kanji, w = item.word;
    return `<div class="card feedback">
      <div class="verdict ${correct ? 'good' : 'bad'}">${correct ? 'Correct' : 'Not quite'}</div>
      ${w ? `<div><span class="big jp">${esc(w.written)}</span> <span class="word-r">${esc(w.reading)}</span></div><div>${esc(w.meaning)}</div>` : ''}
      <div class="muted" style="margin-top:6px"><span class="jp">${esc(k.kanji)}</span> · ${esc(readingsLine(k))} · ${esc(k.meanings.slice(0, 2).join(', '))}</div>
    </div>`;
  }

  function next() {
    if (!queue.length) return summary();
    const entry = queue.shift();
    const q = makeQuestion(entry.item, pool, pickKind(state.cards[entry.cardId] || { step: 0 }), Math.random);
    const textPrompt = q.kind === 'meaning';
    app.innerHTML = `
      <div class="row"><a href="${chapterId ? `#kanji/chapter/${esc(chapterId)}` : '#kanji'}" class="btn">✕</a>
        <div class="grow muted" style="text-align:right">${done} / ${total}</div></div>
      <div class="progress"><div style="width:${(done / total) * 100}%"></div></div>
      <div class="q-label">${LABELS[q.kind]}</div>
      <div class="prompt ${textPrompt ? 'text' : ''}">${esc(q.prompt)}</div>
      <div id="area"></div>`;
    const area = app.querySelector('#area');
    if (q.kind === 'flip') {
      area.innerHTML = `<button class="primary block" id="show">Show answer</button>`;
      area.querySelector('#show').onclick = () => {
        area.innerHTML = `<div class="card flip-back">
            ${q.item.word ? `<div class="word-r">${esc(q.item.word.reading)}</div><div>${esc(q.item.word.meaning)}</div>` : `<div class="word-r">${esc(readingsLine(q.item.kanji))}</div><div>${esc(q.item.kanji.meanings.slice(0, 3).join(', '))}</div>`}
            ${q.item.word ? `<div class="muted" style="margin-top:6px"><span class="jp">${esc(q.item.kanji.kanji)}</span> · ${esc(readingsLine(q.item.kanji))}</div>` : ''}
          </div>
          <div class="two"><button id="miss" class="danger">✕ Missed</button><button id="got" class="primary">✓ Got it</button></div>`;
        area.querySelector('#miss').onclick = () => { answer(entry, false); next(); };
        area.querySelector('#got').onclick = () => { answer(entry, true); next(); };
      };
      return;
    }
    area.innerHTML = `<div class="choices">${q.choices.map((c, i) => `<button class="choice" data-i="${i}">${esc(c)}</button>`).join('')}</div>`;
    area.querySelectorAll('.choice').forEach(btn => btn.onclick = () => {
      const correct = q.choices[btn.dataset.i] === q.answer;
      area.querySelectorAll('.choice').forEach(b => {
        b.disabled = true;
        if (q.choices[b.dataset.i] === q.answer) b.classList.add('right');
      });
      if (!correct) btn.classList.add('wrong');
      answer(entry, correct);
      area.insertAdjacentHTML('beforeend', feedbackHTML(q.item, correct) + '<button id="next" class="primary block">Next</button>');
      const nb = area.querySelector('#next');
      nb.onclick = next;
      nb.focus({ preventScroll: true });
      nb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  function summary() {
    const nd = nextDueIn(chapterId);
    app.innerHTML = `<section class="card hero">
        <div class="count">${right} / ${total}</div>
        <div class="muted">right on the first try</div>
        <p>${nd === null ? '' : `Next review ${esc(fmtIn(nd))}.`}</p>
        <a class="btn primary block" href="${chapterId ? `#kanji/chapter/${esc(chapterId)}` : '#kanji'}">Done</a>
      </section>`;
  }

  next();
}

// ---------- entry points (called by main.js) ----------
let currentScreen = null;
export function mountKanji(d) {
  data = d;
  state = data.kanji.get();
  // Changes from another device or tab: redraw list screens, never interrupt a study session.
  data.kanji.onChange((s) => {
    if (JSON.stringify(s) === JSON.stringify(state)) return; // our own write echoing back
    state = s;
    if (currentScreen === 'home' || currentScreen === 'chapter') routeKanji(location.hash.slice(1).split('/').slice(1));
  });
}

const dec = (x) => { try { return decodeURIComponent(x || ''); } catch { return ''; } };

export function routeKanji([screen, id, mode] = []) {
  currentScreen = ['add', 'chapter', 'study'].includes(screen) ? screen : 'home';
  if (screen === 'add') renderAdd();
  else if (screen === 'chapter') renderChapter(dec(id));
  else if (screen === 'study') renderStudy(id ? dec(id) : undefined, mode === 'all');
  else renderHome();
}
