// The Alarm Clock's Funniest Excuse — make.fun bounty
// u-adzinsyariif-the-alarm-clock-s-funniest-excuse-e9b5f0b3
//
// The entry is one line: the excuse an alarm clock gives its owner for
// failing to wake them up. The program writes that line, and only that
// line, to /output/entry.txt. The text is fixed in this file and the
// run is byte-for-byte deterministic.
//
// The line itself:
//   "0/10: I beeped on time, woke nobody, so I'm demoting myself to kitchen timer."
//
// Why this line (see research.md): the field of 1,214 entries is saturated
// with "I rang at six/seven, you hit snooze nine times", strikes, quits,
// restraining orders and HR complaints — while a rating hook ("0/10",
// "one star") appears in ZERO entries, and "kitchen timer" / "demote" in
// zero. The rating device is the vivid hook; the self-demotion is the
// twist; the clock speaks in the first person, deadpan, in one sentence.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The excuse, exactly as the judge will read it. One line, one sentence,
// 77 characters, no trailing newline in the output file.
const ENTRY =
  "0/10: I beeped on time, woke nobody, so I'm demoting myself to kitchen timer.";

// The gate the sealed scorer applies (RULES.txt): /output/entry.txt must
// be UTF-8 text of 1 to 100 characters, not only white space. We enforce
// the same rule here, plus the brief's own shape: a single line, spoken
// by the clock, with its punch inside the cap.
const MIN_CHARS = 1;
const MAX_CHARS = 100;

function fail(message: string): never {
  console.error(`entry rejected: ${message}`);
  process.exit(1);
}

function validate(text: string): void {
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    fail(`length ${text.length} outside ${MIN_CHARS}..${MAX_CHARS} characters`);
  }
  if (text.trim().length === 0) {
    fail("text is only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("text must stay a single line");
  }
  // One sentence: exactly one sentence terminator, and it closes the line.
  const terminators = [...text].filter((ch) => ch === "." || ch === "!" || ch === "?");
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    fail("text must be exactly one sentence");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0) as number;
    if (code < 0x20 || code === 0x7f) {
      fail(`control character U+${code.toString(16).toUpperCase()} in text`);
    }
  }
}

function main(): void {
  validate(ENTRY);

  // The grader mounts /output; create it when running locally so the
  // same code works in both places. Never delete /output itself.
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");

  // Read the file back and prove it holds exactly the validated line:
  // a write that silently changed a byte must fail loudly instead of
  // shipping a different text to the judge.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    fail("read-back mismatch: file does not hold the validated entry");
  }

  console.log(`wrote ${ENTRY.length} characters to ${outPath}`);
}

main();
