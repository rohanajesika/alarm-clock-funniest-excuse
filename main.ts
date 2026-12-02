// The Alarm Clock's Funniest Excuse — make.fun entry (program/v1).
//
// Writes the clock's one-line excuse to $MAKEFUN_OUTPUT_DIR/entry.txt
// (the grader mounts an empty writable directory at /output and sets
// MAKEFUN_OUTPUT_DIR=/output). No network, no dependencies, no secrets:
// everything the run needs is the fixed line below.
//
// Run: node main.ts
//   Optional first argument: a candidate excuse to validate and write
//   instead of the built-in line. An invalid candidate (empty,
//   whitespace-only, over 100 characters, or multi-line) exits 1 and
//   writes no output file.
import { mkdirSync, writeFileSync, chmodSync, readFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "0/10: I beeped on time, woke nobody, so I'm demoting myself to kitchen timer.";

function isValidLine(text: string): boolean {
  if (text.length === 0) return false;
  if (text.trim().length === 0) return false;
  if (text.length > 100) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // One sentence: exactly one full stop, closing the line.
  if (text.split(".").length - 1 !== 1 || !text.endsWith(".")) return false;
  return true;
}

function main(): number {
  const candidate = process.argv[2];
  if (candidate !== undefined && !isValidLine(candidate)) {
    console.error(
      "invalid excuse: must be one non-empty line of 1-100 characters",
    );
    return 1;
  }
  const text = candidate ?? EXCUSE;
  if (!isValidLine(text)) {
    console.error("invalid excuse: built-in line failed validation");
    return 1;
  }
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, { encoding: "utf8", mode: 0o644 });
  chmodSync(outPath, 0o644);
  // Read the file back and compare it byte for byte before reporting
  // success, so a partial or stale write can never pass silently.
  const written = readFileSync(outPath, "utf8");
  if (written !== text) {
    console.error("verification failed: entry.txt does not match the excuse");
    return 1;
  }
  return 0;
}

process.exit(main());
