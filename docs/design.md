# Kanji Review — design (2026-12-02)

## Why
Learn the kanji from each So Matome N2 chapter quickly and keep them for at least a week. Used mainly on a phone.

## Goals
- User pastes the kanji for a chapter (named, e.g. "W2 Day3"); the site looks up on/kun readings, meanings and 3–5 common words (with readings and glosses) for each kanji.
- User can delete fetched words and add their own.
- Study sessions mix multiple choice (word→reading, reading→word, meaning→word) and flip cards (self-grade got it / missed).
- Spaced repetition: same-day steps (~10 min, ~1 h), then 1 day, 3 days, 7 days, then longer. A miss resets the card. Home shows due counts per chapter.
- Progress saved in the browser (localStorage). Export/import JSON as backup.

## Non-goals
Preloaded N2 list, book content, stroke order / handwriting, multi-device sync, accounts.

## Approaches
1. **Static page + kanjiapi.dev (chosen):** free, no install, needs internet only when adding kanji.
2. Static page + bundled JMdict: offline, but a heavy download for little gain.
3. AI-generated words/sentences: better word choice, but costs money and needs an API key.

## Decisions
- Plain HTML/CSS/JS, no build step, mobile-first. Installable to home screen (manifest).
- Hosted on GitHub Pages from a public repo (user agreed).
- Common words = word variants with JMdict priority tags (ichi1/news1/spec1/…), containing the kanji; prefer shorter, higher-priority words.
- Multiple-choice distractors come from other words in the user's deck (fallback: other words fetched for the same kanji).

## Left to the builder
Exact visual style, interval tuning, number of choices (4).
