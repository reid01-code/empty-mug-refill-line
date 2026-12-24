import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One witty text an empty desk coffee mug would send its owner at 3 PM,
// begging for an afternoon refill, in the mug's own voice.
const line: string =
  "hey. it's 3 p.m., i'm your empty mug, and i've held only pen caps since standup. refill me or i'm unionizing with the stapler.";

function fail(message: string): never {
  throw new Error(message);
}

// Length: the text must stay under 159 characters.
if (line.length === 0 || line.length >= 159) {
  fail(`line length ${line.length} is outside 1..158`);
}
// Exactly one line, like a single text message.
if (line.includes("\n") || line.includes("\r")) {
  fail("line must be a single line");
}
// Plain ASCII only, so the text prints identically everywhere.
if (!/^[\x20-\x7E]+$/.test(line)) {
  fail("line must be printable ASCII");
}
// Clean spacing: no double spaces and no ragged edges.
if (line.includes("  ") || line !== line.trim()) {
  fail("line must have single spaces and no leading/trailing space");
}
// Beat order: greeting -> 3 p.m. -> empty mug -> pen caps since standup
// -> refill demand -> stapler union punchline.
const beats: string[] = [
  "hey.",
  "3 p.m.",
  "empty mug",
  "pen caps",
  "standup",
  "refill me",
  "unionizing with the stapler",
];
let cursor = -1;
for (const beat of beats) {
  const at = line.indexOf(beat, cursor + 1);
  if (at === -1) {
    fail(`missing or out-of-order beat: ${beat}`);
  }
  cursor = at;
}

// Texting voice: all lowercase with no capital letters, and the
// refill demand must appear exactly once so the plea stays sharp.
if (/[A-Z]/.test(line) || !line.startsWith("hey. ")) {
  fail("line must be an all-lowercase text starting with 'hey. '");
}
if ((line.match(/refill me/g) ?? []).length !== 1) {
  fail("line must ask for a refill exactly once");
}

// Office anchor: standup and stapler keep the mug on a desk, and
// the threat must stay the final clause so the text ends on it.
if (!line.endsWith("unionizing with the stapler.")) {
  fail("line must end on the stapler union threat");
}
if ((line.match(/standup/g) ?? []).length !== 1) {
  fail("line must name standup exactly once");
}

const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath: string = join(outDir, "entry.txt");
writeFileSync(outPath, line + "\n", "utf8");

// Read back and verify byte-for-byte before printing.
if (readFileSync(outPath, "utf8") !== line + "\n") {
  fail("entry.txt readback does not match the line");
}

console.log(line);
