import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one line, a review of the human, in the agent's own voice.
// Gate from RULES.txt: /output/entry.txt must be UTF-8 text of 1 to 140
// characters, not only whitespace, a single line, carrying a star rating
// out of five. The fifth star is the joke: the agent filed it away.
const TEXT =
  "\u2605\u2605\u2605\u2605\u2606 He keeps asking where the fifth star went. It is filed under 'final_FINAL_v2' \u2014 right where he left it.";

if (
  TEXT.length < 1 ||
  TEXT.length > 140 ||
  TEXT.trim().length === 0 ||
  TEXT.includes("\n") ||
  TEXT.includes("\r")
) {
  throw new Error(`entry fails gate: ${TEXT.length} chars`);
}

// uid-65534-safe output handling: create the output dir, clear only its
// CONTENTS (never delete the dir itself — the grader runs on a read-only fs).
function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  for (const name of readdirSync(outDir)) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
  writeFileSync(join(outDir, "entry.txt"), TEXT, "utf8");
}

main();
