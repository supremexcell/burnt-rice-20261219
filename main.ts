import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Save the Burnt Rice: a three-step rescue for the edible top layer
// of a scorched pot. The steps are fixed text so the entry is
// byte-identical on every run. The rescue works in order: stop the
// heat and never stir (stirring drags scorch through the whole pot),
// lift only the pale top layer out in shallow scoops that stop above
// the crust (charred bits stay behind), then vent the steam and rest
// the rice under a damp towel (smoke smell leaves, grains stay
// separate because no water is added and nothing is crushed).
const STEPS = [
  "1) Heat off; never stir, or scorch spreads to all grains.",
  "2) Spoon the pale top into a bowl in shallow scoops, stopping 2 cm above the dark crust; leave brown bits behind.",
  "3) Spread thin, vent steam 2 minutes; cover with a damp towel 5 minutes; lift-fluff gently, no added water.",
] as const;

const TEXT = STEPS.join("\n");

const checks = {
  // The gate accepts 1..280 characters of UTF-8 text.
  lengthInRange: (text: string): boolean => {
    const count = [...text].length;
    return count >= 1 && count <= 280;
  },
  hasNonWhitespace: (text: string): boolean => text.trim().length > 0,
  utf8RoundTrip: (text: string): boolean =>
    Buffer.from(text, "utf-8").toString("utf-8") === text,
  // Exactly three numbered steps, in order, one per line, each
  // with a non-empty body after its number and no stray padding.
  exactlyThreeSteps: (text: string): boolean => {
    const lines = text.split("\n");
    return (
      lines.length === 3 &&
      lines.every((line, i) => {
        const prefix = `${i + 1}) `;
        return (
          line.startsWith(prefix) &&
          line.slice(prefix.length).trim().length > 0 &&
          line === line.trim()
        );
      })
    );
  },
  // The gate counts characters; the ranking tie-break counts bytes,
  // so keep the byte length inside the same cap as well.
  underByteCap: (text: string): boolean =>
    Buffer.byteLength(text, "utf-8") <= 280,
} as const;

const charCount = [...TEXT].length;
if (!checks.lengthInRange(TEXT)) {
  throw new Error(`Text must be 1-280 characters, got ${charCount}`);
}
if (!checks.hasNonWhitespace(TEXT)) {
  throw new Error("Text must not be only white space");
}
if (!checks.utf8RoundTrip(TEXT)) {
  throw new Error("Text failed UTF-8 round-trip validation");
}
if (!checks.exactlyThreeSteps(TEXT)) {
  throw new Error("Text must be exactly three numbered steps");
}
if (!checks.underByteCap(TEXT)) {
  throw new Error("Text exceeds the 280-byte cap");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryDir = dirname(fileURLToPath(import.meta.url));
void entryDir;

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, TEXT, {
  encoding: "utf-8",
  mode: 0o644,
});
chmodSync(entryPath, 0o644);
