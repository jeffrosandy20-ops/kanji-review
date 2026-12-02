# Kanji Review Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-first static website where the user adds kanji per chapter, the site fetches readings and common words, and spaced-repetition quizzes keep them in memory for a week+.

**Architecture:** Plain ES modules, no build. Pure logic (SRS scheduling, word selection, question generation, storage) in small modules tested with `node --test`; `app.js` wires them to the DOM. Data from kanjiapi.dev; state in localStorage.

**Tech Stack:** HTML/CSS/vanilla JS (ES modules), Node 26 built-in test runner, GitHub Pages.

**Spec:** `docs/design.md`

## Global Constraints
- No dependencies, no build step; must work when opened from GitHub Pages over HTTPS.
- Mobile-first: usable one-handed at 360px width; tap targets ≥ 44px.
- API: `https://kanjiapi.dev/v1/kanji/{k}` and `https://kanjiapi.dev/v1/words/{k}`.
- Common word = a variant whose `priorities` is non-empty; 3–5 words per kanji.
- SRS steps: 10 min, 1 h, 1 day, 3 days, 7 days, then 14, 30 days. Miss → back to step 0.
- localStorage key `kanjiReview.v1`.
- Commits authored by the user only — no Claude co-author line.

## Review Focus
1. Kanji pasted with spaces, commas, kana, or duplicates → only unique kanji (CJK U+4E00–U+9FFF, U+3400–U+4DBF) are kept.
2. A kanji with no common words (rare kanji) → card still created from the kanji itself (reading/meaning questions), no crash.
3. Offline or API error while adding → chapter saved with the kanji that succeeded; failed ones listed with a retry button.
4. Deck with fewer than 4 words → multiple-choice distractors fall back to readings/words from fetched extras; never shows duplicate options.
5. Corrupt or missing localStorage → app starts with empty state instead of a blank screen.

---

### Task 1: SRS scheduler

**Files:** Create `js/srs.js`, `tests/srs.test.js`, `package.json` (`{"type":"module","scripts":{"test":"node --test tests/"}}`)

**Interfaces:**
- Produces: `STEPS_MS: number[]`; `newCardState(now:number) -> {step:0,due:now,misses:0}`; `review(state, correct:boolean, now:number) -> state`; `isDue(state, now) -> boolean`.

- [ ] Test: `review(newCardState(0), true, 0).due === 10*60e3`; correct at step 4 → due = now + 7 days; incorrect at step 4 → step 0, due = now + 10 min, misses+1; step caps at last index; `isDue` true when `due <= now`.
- [ ] Run `npm test` → FAIL. Implement. Run → PASS. Commit `feat: SRS scheduler`.

### Task 2: Input parsing and word selection

**Files:** Create `js/lookup.js`, `tests/lookup.test.js`

**Interfaces:**
- Produces: `parseKanji(text:string) -> string[]` (unique, order kept); `pickCommonWords(apiWords:any[], kanji:string, max=5) -> {written,reading,meaning}[]`; `fetchKanji(k, fetchFn=fetch) -> Promise<{kanji,on:string[],kun:string[],meanings:string[],words:Word[]}>`.

- [ ] Tests: `parseKanji("依 頼、依abcい")` → `["依","頼"]`. `pickCommonWords` on a fixture shaped like the real API (`[{meanings:[{glosses:[..]}],variants:[{priorities:[..],pronounced,written}]}]`) keeps only variants with non-empty priorities whose `written` includes the kanji, dedupes by `written`, sorts by priority count desc then length asc, caps at `max`, meaning = first 2 glosses joined by "; ". Empty input → `[]`. `fetchKanji` with a stub `fetchFn` returns combined object; rejects on non-OK response.
- [ ] Run → FAIL. Implement. Run → PASS. Commit `feat: kanji parsing and word lookup`.

### Task 3: Store and question generation

**Files:** Create `js/store.js`, `js/quiz.js`, `tests/store.test.js`, `tests/quiz.test.js`

**Interfaces:**
- Consumes: `newCardState`, `isDue` (Task 1); `Word` (Task 2).
- Produces:
  - Store shape `{chapters:[{id,name,createdAt,kanji:[{kanji,on,kun,meanings,words:Word[]}]}], cards:{[cardId]:SrsState}}`; cardId = `chapterId|written` for words, `chapterId|kanji:<k>` for kanji with no words.
  - `loadState(storage) -> State` (bad JSON → empty state); `saveState(storage, state)`; `addChapter(state, name, kanjiEntries, now) -> State`; `removeWord(state, chapterId, kanji, written)`; `addWord(state, chapterId, kanji, word, now)`; `dueCards(state, now, chapterId?) -> {cardId, item}[]`; `exportJSON(state)`, `importJSON(text) -> State`.
  - `makeQuestion(item, pool:Item[], kind:'reading'|'word'|'meaning'|'flip', rng=Math.random) -> {prompt, answer, choices?:string[]}`; 4 unique choices including answer.
- [ ] Tests: store round-trips via a fake storage object; corrupt JSON → empty state; `addChapter` creates one card per word (and one kanji card when words empty); `dueCards` filters by due and chapter. `makeQuestion` with pool of 2 still returns unique choices (falls back to on/kun readings) and always includes the answer; seeded rng gives deterministic order.
- [ ] Run → FAIL. Implement. Run → PASS. Commit `feat: storage and quiz questions`.

### Task 4: UI

**Files:** Create `index.html`, `css/style.css`, `js/app.js`, `manifest.json`, `icon.svg`

**Interfaces:** Consumes everything above.

Screens (hash routes): `#home` (due total + Start, chapter list with due counts, Add chapter, Export/Import), `#add` (name + textarea; shows progress per kanji, errors with Retry; then editable word list: delete ✕, add word form), `#chapter/<id>` (words, Study this chapter), `#study` (one question at a time; MC buttons or flip card with Got it / Missed; feedback shows kanji, reading, meaning; ends with summary and next due time). Japanese font stack: `"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif`.

- [ ] Serve locally (`npx --yes http-server -p 8080` or `python -m http.server`) and check at 360px width in a browser: add chapter "Test" with `依頼`, words appear, study session runs, refresh keeps progress, offline add shows Retry.
- [ ] Commit `feat: mobile UI`.

### Task 5: Deploy

- [ ] Create public GitHub repo `kanji-review` (user creates it on github.com if `gh` unavailable), push `main`, enable Pages (branch `main`, root). Verify the Pages URL loads on a phone-width viewport and lookups work over HTTPS.
