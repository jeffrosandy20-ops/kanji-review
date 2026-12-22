# Credits for data/jp

- **kanji.json**: generated from [davidluzgouveia/kanji-data](https://github.com/davidluzgouveia/kanji-data) (MIT). Readings and meanings come from KANJIDIC by the [Electronic Dictionary Research and Development Group](https://www.edrdg.org/), used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This file is shared under the same license. JLPT levels are from Jonathan Waller's lists (tanos.co.uk).
- **words-n5.json … words-n2.json**: generated from [jamsinclair/open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (MIT), which is based on lists from [tanos.co.uk](http://www.tanos.co.uk/jlpt/) by Jonathan Waller.
- **grammar-n5.json … grammar-n2.json**: written for this project.

To rebuild the kanji and word files: `node tools/build-jp-data.mjs <kanji-jouyou.json> <folder with n5.csv … n2.csv>`.
