import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";

import { buildPlanForWorkspace } from "../scripts/build-books.mjs";

test("buildPlanForWorkspace finds book.adoc entries and maps each to its own output directory", async () => {
  const root = path.resolve("tmp", "test-fixtures", `multi-book-${randomUUID()}`);
  await mkdir(path.join(root, "books", "book-a"), { recursive: true });
  await mkdir(path.join(root, "books", "book-b"), { recursive: true });
  await mkdir(path.join(root, "books", "notes-only"), { recursive: true });
  await writeFile(path.join(root, "books", "book-a", "book.adoc"), "= Book A\n");
  await writeFile(path.join(root, "books", "book-b", "book.adoc"), "= Book B\n");

  const plan = await buildPlanForWorkspace(root);

  assert.deepEqual(
    plan.map((entry) => ({
      bookId: entry.bookId,
      input: path.relative(root, entry.input),
      outputDir: path.relative(root, entry.outputDir)
    })),
    [
      {
        bookId: "book-a",
        input: path.join("books", "book-a", "book.adoc"),
        outputDir: path.join("build", "html", "books", "book-a")
      },
      {
        bookId: "book-b",
        input: path.join("books", "book-b", "book.adoc"),
        outputDir: path.join("build", "html", "books", "book-b")
      }
    ]
  );
});
