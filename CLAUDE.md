# CLAUDE.md

Guide for working on `ha-beer-card`, aligned with `juju35/homeassistant-projects` (`docs/NEW-PROJECT.md`).

## Commits & Git

- Conventional Commits in English, imperative, lower case, max 72 chars (`commitlint.config.cjs`).
- Author identity: `juju35 <julienstephan29@gmail.com>`. Never force-push.
- Bump version only when shipped code, translations, or assets change (CI, tests, README, docs: no bump).
- A bumping PR updates `package.json`, `package-lock.json` (`npm install`), and `CHANGELOG.md` in one commit.

## Local Checks

```bash
npm run check
npm test
npx jscpd .
```

## Architecture

- ES modules in `src/beer/`, assembled by `scripts/bundle.mjs`, split by language via `scripts/i18n-split.mjs`, and minified by `scripts/minify.mjs`.
- `dist/` is never committed.
- All 22 languages live in `src/beer/i18n/<lang>.js` and must stay in sync with `en.js`.
- Follow the graphic charter: 10 px calm tiles, 40 px round tinted icon pastille, no filled buttons, 90 px illustrated header with textured ground bar, `_fill()` keeping `<ha-card>` intact.
- Never show a made-up value: what neither a sensor nor the options give stays `null` in `model.js` and is left out or shown « — ». The curves come from the history (`history.js`), never from a formula.
- Captures: `scripts/screenshots/list.mjs` lists them, the Screenshots workflow renders and commits them; each one is shown in the README, with its dark twin.
- Use **Marketplace** wording in user-facing docs, never HACS.
- Answer issues in the reporter's language.
