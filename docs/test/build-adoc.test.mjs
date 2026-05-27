import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";

import {
  adocBuildPlanForWorkspace,
  buildAdocForWorkspace
} from "../scripts/build-adoc.mjs";

test("adocBuildPlanForWorkspace maps catalog and each book to the adoc output tree", async () => {
  const root = path.resolve("tmp", "test-fixtures", `multi-book-adoc-plan-${randomUUID()}`);
  await mkdir(path.join(root, "books", "book-a"), { recursive: true });
  await mkdir(path.join(root, "books", "book-b"), { recursive: true });
  await mkdir(path.join(root, "books", "notes-only"), { recursive: true });
  await writeFile(path.join(root, "catalog.adoc"), "= Catalog\n");
  await writeFile(path.join(root, "books", "book-a", "book.adoc"), "= Book A\n");
  await writeFile(path.join(root, "books", "book-b", "book.adoc"), "= Book B\n");

  const plan = await adocBuildPlanForWorkspace(root);

  assert.deepEqual(
    plan.map((entry) => ({
      kind: entry.kind,
      bookId: entry.bookId,
      input: path.relative(root, entry.input),
      output: path.relative(root, entry.output)
    })),
    [
      {
        kind: "catalog",
        bookId: null,
        input: "catalog.adoc",
        output: path.join("build", "adoc", "catalog.adoc")
      },
      {
        kind: "book",
        bookId: "book-a",
        input: path.join("books", "book-a", "book.adoc"),
        output: path.join("build", "adoc", "books", "book-a.adoc")
      },
      {
        kind: "book",
        bookId: "book-b",
        input: path.join("books", "book-b", "book.adoc"),
        output: path.join("build", "adoc", "books", "book-b.adoc")
      }
    ]
  );
});

test("buildAdocForWorkspace writes pure text outputs while preserving cross-book xrefs", async () => {
  const root = path.resolve("tmp", "test-fixtures", `multi-book-adoc-build-${randomUUID()}`);
  const bookADir = path.join(root, "books", "book-a");
  const bookBDir = path.join(root, "books", "book-b");
  await mkdir(path.join(root, "shared"), { recursive: true });
  await mkdir(path.join(bookADir, "chapters"), { recursive: true });
  await mkdir(path.join(bookBDir, "chapters"), { recursive: true });
  await writeFile(path.join(root, "shared", "attributes.adoc"), ":series-name: Multi Book Fixture\n");
  await writeFile(
    path.join(root, "catalog.adoc"),
    [
      "= Catalog",
      "",
      "* xref:books/book-a/book.adoc[Book A]",
      "* xref:books/book-b/book.adoc[Book B]"
    ].join("\n")
  );
  await writeFile(
    path.join(bookADir, "book.adoc"),
    [
      "= Book A",
      ":doctype: book",
      "",
      "include::../../shared/attributes.adoc[]",
      "",
      "include::chapters/01-opening.adoc[]"
    ].join("\n")
  );
  await writeFile(path.join(bookADir, "chapters", "01-opening.adoc"), "[#book-boundary]\n== Book Boundary\nText.\n");
  await writeFile(
    path.join(bookBDir, "book.adoc"),
    [
      "= Book B",
      ":doctype: book",
      ":book-a: ../book-a/book.adoc",
      "",
      "include::../../shared/attributes.adoc[]",
      "",
      "include::chapters/01-reference.adoc[]"
    ].join("\n")
  );
  await writeFile(
    path.join(bookBDir, "chapters", "01-reference.adoc"),
    "== Reference\nSee xref:{book-a}#book-boundary[book boundary].\n"
  );

  await buildAdocForWorkspace(root);

  const catalog = await readFile(path.join(root, "build", "adoc", "catalog.adoc"), "utf8");
  const bookA = await readFile(path.join(root, "build", "adoc", "books", "book-a.adoc"), "utf8");
  const bookB = await readFile(path.join(root, "build", "adoc", "books", "book-b.adoc"), "utf8");

  assert.match(catalog, /xref:books\/book-a\/book\.adoc/);
  assert.match(bookA, /:series-name: Multi Book Fixture/);
  assert.match(bookA, /== Book Boundary/);
  assert.match(bookB, /:series-name: Multi Book Fixture/);
  assert.match(bookB, /xref:\{book-a\}#book-boundary/);
  assert.doesNotMatch(`${catalog}\n${bookA}\n${bookB}`, /^[ \t]*include::/m);
});
