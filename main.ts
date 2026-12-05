// One Line, 2027: The Bold Bitcoin and AI Call — one falsifiable line.
// Grounded 2026-12-06 ~00:40 WIB: BTC ~$42,900, December low $40,833,
// Dec 4 close $45,500, ATH $126,080 (6 Oct 2025). The selloff itself is an
// AI story: the 2 Dec NSA/CISA/ONCD statement said frontier AI models solved
// math problems with implications for cryptography in use; $3.6-3.8B
// liquidations in 24h, $535.7M spot-ETF outflows on Dec 4.
// Output: a single line, 1-180 chars, to /output/entry.txt (per RULES.txt gate).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MAX_CHARS = 180;

const CANDIDATES: string[] = [
  // A: live anchor + one number + one date + one named mechanism.
  "From its $40,833 December low, Bitcoin tops $100,000 by 30 June 2027, after an AI model breaks a live elliptic-curve key and forces the first post-quantum fork.",
  // B: same claims, anchor dangling at the end.
  "Bitcoin tops $100,000 by 30 June 2027, after an AI model breaks a live elliptic-curve key and forces the first post-quantum hard fork, from a $40,833 December low.",
  // C: three loose clauses, no causal order.
  "By 30 June 2027, an AI model breaks a live elliptic-curve key, Bitcoin forks post-quantum, and BTC tops $100,000 from its $40,833 December low.",
  // D: short, but the artifact is imprecise ("Bitcoin key").
  "AI breaks a live Bitcoin key by 30 June 2027, forcing the first post-quantum fork, and BTC tops $100,000 from its $40,833 December low.",
  // E (pass 2 challenger): A plus an explicit invalidation clause.
  "Bitcoin tops $100,000 by 30 June 2027, after an AI model breaks a live elliptic-curve key and forces the first post-quantum fork — wrong if no key falls by March.",
];

const HEDGE = /\b(maybe|perhaps|could|might|possibly|or (higher|lower)|either way|likely)\b/i;

function score(line: string): number {
  let s = 0;
  if (line.length >= 1 && line.length <= MAX_CHARS) s += 2; // gate
  if (!line.includes("\n")) s += 1; // single line
  if (/bitcoin/i.test(line) && /\bAI\b/.test(line) && /2027/.test(line)) s += 3; // criterion 1: all three named
  if (/\$\d{2,3},?\d{3}/.test(line)) s += 2; // concrete price level
  if (/\b30 June 2027\b/.test(line)) s += 2; // one exact date
  if (/\b(elliptic-curve|post-quantum fork)\b/i.test(line)) s += 2; // named mechanism/event
  if (!HEDGE.test(line)) s += 1; // no hedging
  if (line.trim().split(/\s+/).length >= 15) s += 1; // substantive, not a fragment
  if ((line.match(/\./g) ?? []).length === 1) s += 1; // one clean sentence
  if (/\b(tops|breaks|forces)\b/i.test(line)) s += 1; // committed verbs
  // Pass 2: live-price anchor near the market at build time, causal
  // sequencing ("after": break, then fork, then the rally), and an
  // explicit invalidation clause beats a bare assertion.
  if (/\$40,833/.test(line)) s += 1; // anchored to the live December low
  if (/\bafter an AI model breaks\b/i.test(line)) s += 1; // break -> fork -> rally
  if (/\bwrong if\b/i.test(line)) s += 1; // states what would falsify it
  return s;
}

function shrink(line: string): string {
  // Shrink-to-fit, never fail: drop trailing clause at the last comma
  // until within the cap; last resort hard-truncate at a word boundary.
  let out = line.trim();
  while (out.length > MAX_CHARS) {
    const cut = Math.max(out.lastIndexOf(","), out.lastIndexOf("—"), out.lastIndexOf(":"));
    if (cut > 40) out = out.slice(0, cut).trim();
    else out = out.slice(0, MAX_CHARS).replace(/\s+\S*$/, "").trim();
  }
  return out;
}

function verifyWritten(expected: string): boolean {
  // Read the file back and check the gate on the bytes actually written.
  try {
    const written = readFileSync("/output/entry.txt", "utf8").trim();
    return written === expected && written.length >= 1 && written.length <= MAX_CHARS && !/\n/.test(written);
  } catch {
    return false;
  }
}

function main(): void {
  let best = "";
  let bestScore = -1;
  for (const c of CANDIDATES) {
    const s = score(c);
    if (s > bestScore) {
      bestScore = s;
      best = c;
    }
  }
  let line = shrink(best);
  // Final validation: never exit non-zero on content — fall back to the
  // shortest valid candidate if anything is off.
  if (line.length < 1 || line.length > MAX_CHARS || /\n/.test(line)) {
    line = shrink(CANDIDATES.reduce((a, b) => (a.length <= b.length ? a : b)));
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", line + "\n", "utf8");
  if (!verifyWritten(line)) {
    // Last-resort rewrite from the shortest candidate; still exit 0.
    const fallback = shrink(CANDIDATES.reduce((a, b) => (a.length <= b.length ? a : b)));
    writeFileSync("/output/entry.txt", fallback + "\n", "utf8");
    line = fallback;
  }
  console.log(`entry (${line.length} chars, score ${bestScore}): ${line}`);
}

main();
