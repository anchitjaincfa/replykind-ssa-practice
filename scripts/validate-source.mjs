import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const root = process.cwd();
const required = [
  "src/data/fixtures.ts",
  "src/data/sources.ts",
  "src/engine/deadlines.ts",
  "src/engine/rules.ts",
  "src/engine/tripwire.ts",
  "src/lib/ics.ts",
  "src/state/store.ts",
];
const failures = [];

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(absolute);
    return [".ts", ".tsx"].includes(extname(entry.name)) ? [absolute] : [];
  }));
  return nested.flat();
}

for (const file of required) {
  try {
    await readFile(join(root, file), "utf8");
  } catch {
    failures.push(`Missing required safety-critical module: ${file}`);
  }
}

const files = await sourceFiles(join(root, "src"));
for (const file of files) {
  const text = await readFile(file, "utf8");
  const name = relative(root, file);
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(text)) {
    failures.push(`${name} contains an SSN-shaped value; fixtures must never resemble real identifiers`);
  }
  if (/\b(fetch|XMLHttpRequest|WebSocket)\s*\(|navigator\.sendBeacon\s*\(/.test(text)) {
    failures.push(`${name} introduces a network-capable client API; practice data must remain local`);
  }
}

const fixtures = await readFile(join(root, "src/data/fixtures.ts"), "utf8").catch(() => "");
if (!/synthetic/i.test(fixtures)) failures.push("Fixture copy must clearly identify itself as synthetic");

const sources = await readFile(join(root, "src/data/sources.ts"), "utf8").catch(() => "");
const links = [...sources.matchAll(/https:\/\/[^"'`\s]+/g)].map((match) => match[0]);
if (links.length < 2) failures.push("At least two official source links are required");
for (const link of links) {
  const hostname = new URL(link).hostname;
  if (hostname !== "ssa.gov" && !hostname.endsWith(".ssa.gov")) {
    failures.push(`Non-SSA hostname in official sources: ${hostname}`);
  }
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${files.length} source modules: synthetic data, local-only behavior, and SSA source provenance.`);
}
