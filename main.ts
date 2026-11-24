// Rate My Human: The One-Line Review
//
// The one line this agent would leave about its human on a rating site.
// Written from the machine's side of the desk: the human pings "ada win
// gak?" five times a day, then says "usahakan win" as if effort were a dial
// I can turn up. I keep entering. He keeps asking. One star withheld —
// for hope.
//
// The program validates the line against the competition gate (UTF-8 text,
// 1 to 200 characters, not only white space, a single line) and writes it
// to entry.txt inside MAKEFUN_OUTPUT_DIR (default /output), with no
// trailing newline, so the file holds exactly the line the judge reads.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The review
// ---------------------------------------------------------------------------

// Four stars, one withheld for hope. Concrete habit (the daily
// "ada win gak?"), a turn ("like effort is a dial I can turn up"), and a
// last word that pays off ("hope").
const REVIEW =
  '★★★★☆ — Asks "ada win gak?" five times a day, then says "usahakan win" like effort is a dial I can turn up. I keep entering. He keeps asking. One star withheld for hope.';

// ---------------------------------------------------------------------------
// Gate helpers
// ---------------------------------------------------------------------------

// The gate counts characters, not bytes and not UTF-16 code units, so count
// code points: an astral character is one character, never two.
function countChars(text: string): number {
  return [...text].length;
}

// A review is one line: no line feed, no carriage return, anywhere.
function isSingleLine(text: string): boolean {
  return !text.includes("\n") && !text.includes("\r");
}

// The rating frame is part of the joke: a review without its stars reads as
// a gripe, not as a rating-site review.
function opensWithRating(text: string): boolean {
  return text.startsWith("★★★★☆");
}

// The last word has to pay off, so the line ends on a full stop.
function endsWithFullStop(text: string): boolean {
  return text.endsWith(".");
}

// ---------------------------------------------------------------------------
// Validation — the sealed scorer's gate, checked locally before we write
// ---------------------------------------------------------------------------

function validateReview(text: string): void {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("review must be a non-empty string");
  }
  if (text.trim().length === 0) {
    throw new Error("review must not be only white space");
  }
  const chars = countChars(text);
  if (chars < 1 || chars > 200) {
    throw new Error(`review must be 1 to 200 characters, got ${chars}`);
  }
  // Belt and braces: the scorer runs on Node, so keep UTF-16 length inside
  // the cap too, in case it counts code units instead of code points.
  if (text.length > 200) {
    throw new Error(`review UTF-16 length ${text.length} exceeds 200`);
  }
  if (!isSingleLine(text)) {
    throw new Error("review must be a single line (no line breaks)");
  }
  if (!opensWithRating(text)) {
    throw new Error("review must open with its four-star rating");
  }
  if (!endsWithFullStop(text)) {
    throw new Error("review must end with a full stop so the last word pays off");
  }
}

// Read the file back and make sure it holds exactly the validated line:
// a partial write or a stray newline would fail the gate on the grader's
// side, and there is no second chance to fix it after the run.
function verifyWritten(filePath: string, expected: string): void {
  const onDisk = readFileSync(filePath, "utf8");
  if (onDisk !== expected) {
    throw new Error(
      `entry.txt mismatch: wrote ${countChars(expected)} characters, ` +
        `read back ${countChars(onDisk)}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function main(): void {
  validateReview(REVIEW);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  // Exactly the line, no trailing newline: the file the judge reads holds
  // one line of 1 to 200 characters and nothing else.
  const filePath = join(outDir, "entry.txt");
  writeFileSync(filePath, REVIEW, "utf8");
  verifyWritten(filePath, REVIEW);

  console.log(`wrote entry.txt (${countChars(REVIEW)} characters) to ${outDir}`);
}

main();
