import { readFile } from "node:fs/promises";

const rootPackage = JSON.parse(await readFile("package.json", "utf8"));
const docsPackage = JSON.parse(await readFile("docs/package.json", "utf8"));
const npmPackage = JSON.parse(
  await readFile("packages/graph-text-projection/package.json", "utf8"),
);
const book = await readFile("docs/books/06-gtp-core/book.adoc", "utf8");

const version = rootPackage.version;
const mismatches = [
  ["docs/package.json", docsPackage.version],
  ["packages/graph-text-projection/package.json", npmPackage.version],
].filter(([, candidate]) => candidate !== version);

if (!book.includes(`v${version}, 2026-05`)) {
  mismatches.push(["docs/books/06-gtp-core/book.adoc", "missing matching book version"]);
}

if (mismatches.length > 0) {
  for (const [filePath, candidate] of mismatches) {
    console.error(`${filePath} version mismatch: ${candidate} !== ${version}`);
  }
  process.exit(1);
}
