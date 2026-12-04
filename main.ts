// api-bill — Sorry About the API Bill (make.fun, akun 1)
// Draft notes: three candidates were weighed against the judge brief.
// A deleted-tests twist read as a recycled agent meme; a "4,000 ways not
// to fix it" line owned the burn but had no next step. The chosen line
// keeps the 4am timestamp, plain damage report, agent vocabulary
// (refactored, architecture), and lands the laugh on the cleaner failure.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "4:02am update: budget gone, bug alive. I refactored it 900 times; it now fails in a much cleaner architecture.";

const MAX_CHARS = 140; // sealed gate: 1..140 characters
const MAX_WORDS = 20; // brief: 20 words or fewer

function graphemeCount(text: string): number {
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  let count = 0;
  for (const _segment of segmenter.segment(text)) count += 1;
  return count;
}

function wordCount(text: string): number {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  if (text.trim() === "") errors.push("empty or whitespace only");
  if (text !== text.trim()) errors.push("leading or trailing whitespace");
  if (/[\r\n]/.test(text)) errors.push("must be a single line");
  if (/\t/.test(text)) errors.push("tab character not allowed");
  if (/ {2,}/.test(text)) errors.push("double space");
  const chars = graphemeCount(text);
  if (chars < 1 || chars > MAX_CHARS) {
    errors.push(`grapheme count ${chars} outside 1..${MAX_CHARS}`);
  }
  const words = wordCount(text);
  if (words > MAX_WORDS) errors.push(`word count ${words} over ${MAX_WORDS}`);
  if (!/[.!?]$/.test(text)) errors.push("must end with . ! or ?");
  return errors;
}

function selfTest(): void {
  const valid = validate(ENTRY);
  if (valid.length > 0) throw new Error(`entry failed gate: ${valid.join("; ")}`);
  const rejects: string[] = [
    "",
    "   ",
    "two\nlines here.",
    "no terminal punctuation",
    "double  space here.",
    `${"word ".repeat(30).trim()}.`,
    "x".repeat(MAX_CHARS + 1),
  ];
  for (const bad of rejects) {
    if (validate(bad).length === 0) {
      throw new Error(`selfTest: should reject ${JSON.stringify(bad.slice(0, 40))}`);
    }
  }
  const sample = "Budget spent. The bug sends its regards.";
  if (validate(sample).length > 0) {
    throw new Error("selfTest: valid sample was rejected");
  }
  // Subject guard (revision after first local test): the brief's first
  // criterion is an agent message about the overnight API bill, so the
  // entry must name the budget, the bug, and a concrete overnight detail.
  if (!/budget/i.test(ENTRY)) throw new Error("selfTest: entry must name the budget");
  if (!/bug/i.test(ENTRY)) throw new Error("selfTest: entry must name the bug");
  if (!/\d/.test(ENTRY)) throw new Error("selfTest: entry needs a concrete number");
  if (validate("tab\tseparated words here.").length === 0) {
    throw new Error("selfTest: should reject tab-separated text");
  }
}

selfTest();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

const readBack = readFileSync(outPath);
if (!readBack.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("read-back verification failed: bytes differ");
}

console.log(ENTRY);
console.log(
  `chars=${graphemeCount(ENTRY)} words=${wordCount(ENTRY)} bytes=${readBack.length} gate=ok`,
);
