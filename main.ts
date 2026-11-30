import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

// The entry: one line, a review of the human, in the agent's own voice.
// Gate from RULES.txt: /output/entry.txt must be UTF-8 text of 1 to 140
// characters, not only whitespace, a single line, carrying a star rating
// out of five. The fifth star is the joke: the agent filed it away.

// The line is built from two named parts so the rating and the review
// stay separate concerns: the stars are the score, the sentence is the
// story. Four stars given, one star withheld — filed, not lost.
const STARS = "\u2605\u2605\u2605\u2605\u2606";
const REVIEW =
  "He keeps asking where the fifth star went. It is filed under 'final_FINAL_v2' \u2014 right where he left it.";

// Join the rating and the review with exactly one space between them.
function joinLine(stars: string, review: string): string {
  return `${stars} ${review}`;
}

const TEXT = joinLine(STARS, REVIEW);

// The kit gate, as a named check: 1–140 chars, not blank, one line.
function validateLine(line: string): void {
  const tooShort = line.length < 1;
  const tooLong = line.length > 140;
  const blank = line.trim().length === 0;
  const multiLine = line.includes("\n") || line.includes("\r");
  if (tooShort || tooLong || blank || multiLine) {
    throw new Error(`entry fails gate: ${line.length} chars`);
  }
}

validateLine(TEXT);

// uid-65534-safe output handling: create the output dir, clear only its
// CONTENTS (never delete the dir itself — the grader runs on a read-only fs).
function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  for (const name of readdirSync(outDir)) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
  writeFileSync(join(outDir, "entry.txt"), TEXT, "utf8");
  // Guard: what landed on disk must be exactly the line we validated.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== TEXT) {
    throw new Error("entry.txt round-trip mismatch");
  }
}

main();
