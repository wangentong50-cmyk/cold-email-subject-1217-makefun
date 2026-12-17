import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// One reusable fill-in formula plus one filled example, under 40 words total.
// Four slots only - name, measurable result, timeframe, similar company - so
// a busy stranger sees relevance, proof and scale before the second glance.
const ENTRY = `Formula: [Name] — [measurable result] in [timeframe] for [similar company]?
Example: Maya — 38% fewer no-shows in 30 days for BrightDental?`;

function validate(text: string): void {
  // Gate: UTF-8 text of 1-280 characters, not only white space.
  const chars = [...text].length;
  if (chars < 1 || chars > 280) {
    throw new Error(`entry must be 1-280 characters, got ${chars}`);
  }
  if (text.trim().length === 0) throw new Error("entry is only white space");
  // The brief: formula plus filled example, fewer than 40 words in total.
  const words = text.trim().split(/\s+/);
  if (words.length >= 40) throw new Error(`under 40 words required, got ${words.length}`);
  const lines = text.split("\n");
  if (lines.length !== 2) throw new Error("exactly two lines: formula, then example");
  if (!lines[0].startsWith("Formula: ")) throw new Error("line 1 must be the formula");
  if (!lines[1].startsWith("Example: ")) throw new Error("line 2 must be the example");
  // Slots must be obvious and few; the example must fill them with specifics,
  // following the formula's shape exactly (name, result, timeframe, company).
  const slots = lines[0].match(/\[[^\]]+\]/g) ?? [];
  if (slots.length < 3 || slots.length > 4) {
    throw new Error(`formula needs 3-4 fill-in slots, got ${slots.length}`);
  }
  if (lines[1].includes("[") || lines[1].includes("]")) {
    throw new Error("example must be filled in, with no slots left");
  }
  if (!/\d+%/.test(lines[1]) || !/\bin \d+ days\b/.test(lines[1])) {
    throw new Error("example needs a measurable result and a timeframe");
  }
  if (!lines[0].endsWith("?") || !lines[1].endsWith("?")) {
    throw new Error("formula and example must both end as the same question");
  }
  const spammy = /\b(free|guaranteed|act now|!!!|$$$)\b/i;
  if (spammy.test(text)) throw new Error("spam gimmicks make strangers delete");
}

// Structural margin check: keep real headroom under both the 40-word brief
// and the 280-character gate so the entry never grazes either limit.
function checkMargin(text: string, wordCap: number, gateCap: number): void {
  const words = text.trim().split(/\s+/).length;
  const chars = [...text].length;
  if (wordCap - words < 10) throw new Error(`only ${wordCap - words} words of margin`);
  if (gateCap - chars < 60) throw new Error(`only ${gateCap - chars} chars of margin`);
}

validate(ENTRY);
checkMargin(ENTRY, 40, 280);
const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644);
console.log(`wrote ${ENTRY.trim().split(/\s+/).length} words to ${out}`);
