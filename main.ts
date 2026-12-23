// JSONL object filter: keep lines that are exactly one JSON object.
//
// The grader starts this program with no arguments. It reads the only
// file /input/<id>.in and writes /output/<id>.out with the same id.
// Outside the container, grade-local hands over MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR instead, so each is read from the environment and
// falls back to /input and /output when unset.
//
// Lines end at LF (0x0A) and nowhere else: a CR is a byte of its line
// and is kept, a last line without LF is still a line, and a trailing
// LF does not start an extra line. Each kept line is written as its
// original bytes followed by one LF, so spacing, CRs and key order all
// survive untouched.

const fs = require("node:fs");
const path = require("node:path");

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The input directory holds exactly one "<id>.in" file. Only regular
// files count, so a stray directory can never be mistaken for it.
const names = fs
  .readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .filter((name) => {
    try {
      return fs.statSync(path.join(inputDir, name)).isFile();
    } catch {
      return false;
    }
  });
names.sort();
if (names.length === 0) {
  process.exit(0);
}
const inputName = names[0];
const id = inputName.slice(0, -3);

const data = fs.readFileSync(path.join(inputDir, inputName));

const LF = 0x0a;
const CR = 0x0d;
const TAB = 0x09;
const SPACE = 0x20;
const OPEN_BRACE = 0x7b; // {
const CLOSE_BRACE = 0x7d; // }

const newline = Buffer.from([LF]);
const kept = [];

// Decide whether the byte range [start, end) is exactly one JSON object.
// JSON whitespace is space, tab, CR and LF; a line contains no LF, so
// only the first three can pad it. Anything whose first non-whitespace
// byte is not "{" cannot be an object (arrays, strings, numbers,
// literals and blank lines all drop here), and neither can anything
// whose last non-whitespace byte is not "}". Those two checks are only
// a fast path: every line that passes them is handed to JSON.parse,
// whose RFC 8259 grammar makes the real decision, and the parsed value
// must be a non-null, non-array object.
function isObjectLine(start, end) {
  let first = start;
  while (first < end) {
    const byte = data[first];
    if (byte !== SPACE && byte !== TAB && byte !== CR) break;
    first++;
  }
  if (first >= end || data[first] !== OPEN_BRACE) return false;

  let last = end - 1;
  while (last > first) {
    const byte = data[last];
    if (byte !== SPACE && byte !== TAB && byte !== CR) break;
    last--;
  }
  if (data[last] !== CLOSE_BRACE) return false;

  let value;
  try {
    value = JSON.parse(data.toString("utf8", start, end));
  } catch {
    return false;
  }
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Walk the file byte by byte, splitting at LF only. subarray views keep
// the original bytes without copying; Buffer.concat copies once at the
// end. An empty file runs no iterations and still writes an empty
// output below.
let lineStart = 0;
while (lineStart < data.length) {
  let lineEnd = data.indexOf(LF, lineStart);
  const hasLf = lineEnd !== -1;
  if (!hasLf) lineEnd = data.length;

  if (isObjectLine(lineStart, lineEnd)) {
    kept.push(data.subarray(lineStart, lineEnd), newline);
  }

  if (!hasLf) break;
  lineStart = lineEnd + 1;
}

fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, id + ".out");
fs.writeFileSync(outputPath, Buffer.concat(kept), { mode: 0o644 });
fs.chmodSync(outputPath, 0o644);
