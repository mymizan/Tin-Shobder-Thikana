# Word list (`bn-words.txt`)

Source of truth for the production vocabulary: UTF-8 text, one Bengali word
per line (5,000 today). A JSON array at `bn-words.json` is accepted instead,
but only one of the two should exist — the `.txt` wins when both are present.

## Editing safely

Just edit the file and run anything: `npm run dev`, `npm test`, and
`npm run build` all re-validate and re-embed the list automatically
(`npm run words:sync`, or `npm run words:check` for validation only).

- Adding, removing, or reordering words is safe: every list gets a content
  version (`bn-<count>-<hash>`), so updates are always detectable.
- Removing too many words fails loudly: the engine requires at least 2,229
  words to cover the grid and refuses to start otherwise.
- Bad entries fail loudly too: the validator names the exact line for
  duplicates (after Unicode normalization), blanks inside words, dots,
  danda, or non-string JSON entries.

Nothing ships silently: an invalid list breaks the build/test with a clear
message instead of producing wrong addresses.

## Checking for duplicates

`npm run dev` stops at the first duplicate, which is slow when a list has
several. List them all first:

```bash
npm run words:dupes
# or: node scripts/find-duplicates.mjs [path-to-wordlist]
```

It uses the same NFC normalization as the validator, so Unicode
look-alikes (for example precomposed vs. decomposed forms) are reported as
duplicates. Exit code is `0` when clean, `1` when duplicates are found.

## Removing duplicates

Back up the list if the exact wording/order matters, then run:

```bash
npm run words:dedupe
# preview only: node scripts/dedupe-words.mjs --check
```

This keeps the first occurrence of each word, drops later duplicates and
blank lines, and rewrites the wordlist in first-seen order. Because word
position is the word's index, deduping shifts indexes and changes the
dictionary version — previously issued addresses can decode differently
afterwards. Run `npm run words:check` after deduping to confirm the result
still validates and covers the grid.
