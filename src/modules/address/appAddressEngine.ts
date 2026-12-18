import { BengaliAddressEngine } from "./BengaliAddressEngine";
import WORDS from "./bnWords.json";

/**
 * The app's live address engine, built from the validated `data/bn-words.txt`
 * list (embedded via the generated `bnWords.json`; refreshed automatically by
 * `npm run words:sync` before dev/test/build). Construction throws loudly —
 * with the offending line or the capacity shortfall — if the word list is
 * edited into an invalid state, so bad updates can never ship silent
 * mis-addressing. The demo `MockAddressEngine` remains for tests only.
 */
export const appAddressEngine = new BengaliAddressEngine([...WORDS]);
