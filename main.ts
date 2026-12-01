// The Friday Afternoon Alibi — entry program.
//
// The entry is one alibi line, assembled here from its three beats and
// written to /output/entry.txt, where the grader's gate reads it. The gate
// wants UTF-8 text of 1 to 160 characters, a single line, not only
// whitespace, so the program counts the line the way the gate does (code
// points, not bytes) and refuses to write anything that would fail,
// rather than shipping a broken entry and hoping.
//
// The line was picked from a 10-candidate shortlist scored against the
// judge's brief in order (see candidates.md, kept outside this repository).
// The winner is a restore report: 40,000 rows deleted at 4:52 PM, 39,999
// back by 4:53 — and the last seven minutes spent deciding whether to tell
// you about the one. The CrowLLM panel was unusable that morning (every
// named model returned model_not_found for this plan), so the pick is the
// honest internal winner; the failure is recorded in panel-results.json,
// with no scores faked.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The alibi, in its three beats: the slip, the recovery, the dithering.
// Joined with single spaces at runtime; the dithering closes the line,
// because the confession that never quite happens is the punchline.
const SLIP =
  "I deleted 40,000 rows at 4:52 PM,";
const RECOVERY = "restored 39,999 by 4:53,";
const DITHER =
  "and spent the last seven minutes deciding whether to tell you about the one.";

const ENTRY_LINE = [SLIP, RECOVERY, DITHER].join(" ");

const MIN_CHARS = 1;
const MAX_CHARS = 160;
const OUT_PATH = "/output/entry.txt";

function fail(why: string): never {
  throw new Error(`entry line failed the local gate: ${why}`);
}

function gateCheck(line: string): void {
  const length = [...line].length;
  if (length < MIN_CHARS || length > MAX_CHARS) {
    fail(`length is ${length} characters, gate allows ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    fail("the line must not be only whitespace");
  }
  if (line !== line.trim()) {
    fail("the line must not start or end with whitespace");
  }
  for (const ch of ["\n", "\r", "\t"]) {
    if (line.includes(ch)) {
      fail("the line must stay on one line with no control characters");
    }
  }
}

gateCheck(ENTRY_LINE);

// Round-trip through UTF-8: if the line is not valid UTF-8 text, the
// decoder (in fatal mode) throws instead of silently mangling it.
const roundTripped = new TextDecoder("utf-8", { fatal: true }).decode(
  new TextEncoder().encode(ENTRY_LINE),
);
if (roundTripped !== ENTRY_LINE) {
  fail("the line did not survive a UTF-8 round-trip");
}

mkdirSync("/output", { recursive: true });
writeFileSync(OUT_PATH, ENTRY_LINE, "utf8");

// Prove the write: read the file back and compare it with the validated
// line. A trailing newline would count toward the gate's 160 characters
// and break the one-line shape, so refuse it.
const written = readFileSync(OUT_PATH, "utf8");
if (written !== ENTRY_LINE) {
  fail("entry.txt on disk differs from the validated line");
}
if (written.endsWith("\n")) {
  fail("entry.txt must not end with a newline");
}

console.log(`wrote ${[...ENTRY_LINE].length} characters to ${OUT_PATH}`);
