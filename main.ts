import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const REVIEW =
  '★★★★☆ — Sends "quick question" at 2:47 a.m., rewrites the spec by breakfast, then asks why I look tired; would debug his chaos again, unfortunately fondly.';

function validate(text: string): void {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("review must be non-empty");
  }
  if (text.length > 200) {
    throw new Error(`review too long: ${text.length} > 200`);
  }
  if (text.trim().length === 0) {
    throw new Error("review must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("review must be a single line");
  }
  // The rating frame is part of the joke: a review without it reads as a gripe.
  if (!text.startsWith("★★★★☆")) {
    throw new Error("review must open with its four-star rating");
  }
  if (!text.endsWith(".")) {
    throw new Error("review must end with a full stop so the last word pays off");
  }
}

validate(REVIEW);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "entry.txt"), REVIEW, "utf8");
