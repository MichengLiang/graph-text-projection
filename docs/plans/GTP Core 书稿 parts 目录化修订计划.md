# GTP Core 书稿 parts 目录化修订计划

本计划定义 `docs/books/06-gtp-core/` 的目录结构二次健康化工作。本轮目标是把当前平铺的 `chapters/` 目录迁移为按 part 分组的 `parts/` 目录，使文件系统直接表达书籍分部结构，并为后续插入章节保留编排空间。

本计划不替代上一轮 `GTP Core 书稿重构开工前方案.md`。上一轮方案记录书籍结构角色、锚点、关系谓词、术语表、索引和标题元数据的建设过程；本计划只约束本轮目录结构迁移。

## 参考依据

本轮结构参考以下标本书源目录：

* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/07-structured-writing-conventions/book.adoc`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/07-structured-writing-conventions/parts/`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/07-structured-writing-conventions/parts/100-source-surface/030-source-order-notation.adoc`

参考书采用 `parts/<part-number>-<part-name>/` 目录，并在每个 part 目录内使用 `_partintro.adoc` 和 `010-...adoc`、`020-...adoc`、`030-...adoc` 形式的 chapter 文件。`030-source-order-notation.adoc` 明确说明：part 目录使用 `100-`、`200-`、`300-`；chapter 文件在所属 part 内使用 `010-`、`020-`、`030-`；中间插入新文件时，使用相邻编号之间的空位。

## 设计原则

第一，目录结构表达书籍分部。当前 GTP Core 有五个 part，但正文文件全部平铺在 `chapters/` 下。迁移后，part 成为文件系统中的一级结构对象。

第二，源文件编排号服务维护者观察顺序，不承担稳定引用职责。稳定引用继续由 heading 显式 ID 承担，例如 `projection-request`、`adapter-contract`、`verification`。本轮不得修改这些 heading ID。

第三，采用 `100/010` 编排号。part 目录使用 `100`、`200`、`300`、`400`、`500`；part 内 chapter 使用 `010`、`020`、`030` 递增。该编号为未来插入 `150-...`、`025-...` 等新文件保留空间。

第四，保持语义不变。本轮目录迁移不得修改 GTP Core language、projection request、Adapter contract、SDK、验证、示例、术语表、关系谓词、索引和标题元数据的规范含义。

第五，`book.adoc` 保持书籍结构入口职责。part 标题继续写在 `book.adoc`；partintro 文本移动到对应 part 目录的 `_partintro.adoc`；章节 include 路径更新为 `parts/...`。

第六，frontmatter 与 backmatter 保持原定位。`project-identity.adoc`、`adjacent-objects.adoc`、`relation-vocabulary.adoc`、`glossary.adoc`、`bibliography.adoc`、`index.adoc` 继续保留在 `backmatter/`。

第七，不新增不必要前置材料。不为形式完整性补充 abstract、colophon、dedication 或 acknowledgments。

## 目标目录结构

[source,text]
----
docs/books/06-gtp-core/
├── book.adoc
├── frontmatter/
│   └── preface.adoc
├── parts/
│   ├── 100-problem-world-and-boundary/
│   │   ├── _partintro.adoc
│   │   ├── 010-problem-world.adoc
│   │   ├── 020-object-and-nongoals.adoc
│   │   ├── 030-design-discipline.adoc
│   │   └── 040-project-scope-and-layers.adoc
│   ├── 200-core-language/
│   │   ├── _partintro.adoc
│   │   ├── 010-document-structure.adoc
│   │   ├── 020-lexical-values.adoc
│   │   ├── 030-lexical-contract.adoc
│   │   ├── 040-core-statements.adoc
│   │   ├── 050-grammar.adoc
│   │   ├── 060-core-semantics.adoc
│   │   ├── 070-view-selection.adoc
│   │   ├── 080-profile-view.adoc
│   │   ├── 090-path-view.adoc
│   │   ├── 100-subgraph-view.adoc
│   │   ├── 110-match-view.adoc
│   │   ├── 120-table-scalar-view.adoc
│   │   ├── 130-errors-completeness.adoc
│   │   └── 140-ordering-stability.adoc
│   ├── 300-projection-request-and-adapters/
│   │   ├── _partintro.adoc
│   │   ├── 010-projection-request.adoc
│   │   ├── 020-adapter-contract.adoc
│   │   ├── 030-neo4j-adapter.adoc
│   │   ├── 040-rdf12-adapter.adoc
│   │   └── 050-sparql12-adapter.adoc
│   ├── 400-sdk-and-developer-contract/
│   │   ├── _partintro.adoc
│   │   ├── 010-sdk-surface.adoc
│   │   ├── 020-document-api.adoc
│   │   ├── 030-projector-api.adoc
│   │   ├── 040-language-bindings.adoc
│   │   └── 050-cli-and-fixtures.adoc
│   └── 500-verification-examples-and-publishing-boundary/
│       ├── _partintro.adoc
│       ├── 010-verification.adoc
│       └── 020-end-to-end-examples.adoc
└── backmatter/
    ├── glossary.adoc
    ├── project-identity.adoc
    ├── adjacent-objects.adoc
    ├── relation-vocabulary.adoc
    ├── bibliography.adoc
    └── index.adoc
----

## 迁移映射

[cols="1,1", options="header"]
|===
|当前路径 |目标路径

|`chapters/01-problem-world.adoc`
|`parts/100-problem-world-and-boundary/010-problem-world.adoc`

|`chapters/02-object-and-nongoals.adoc`
|`parts/100-problem-world-and-boundary/020-object-and-nongoals.adoc`

|`chapters/03-design-discipline.adoc`
|`parts/100-problem-world-and-boundary/030-design-discipline.adoc`

|`chapters/04-project-scope-and-layers.adoc`
|`parts/100-problem-world-and-boundary/040-project-scope-and-layers.adoc`

|`chapters/05-document-structure.adoc`
|`parts/200-core-language/010-document-structure.adoc`

|`chapters/06-lexical-values.adoc`
|`parts/200-core-language/020-lexical-values.adoc`

|`chapters/07-lexical-contract.adoc`
|`parts/200-core-language/030-lexical-contract.adoc`

|`chapters/08-core-statements.adoc`
|`parts/200-core-language/040-core-statements.adoc`

|`chapters/09-grammar.adoc`
|`parts/200-core-language/050-grammar.adoc`

|`chapters/10-core-semantics.adoc`
|`parts/200-core-language/060-core-semantics.adoc`

|`chapters/11-view-selection.adoc`
|`parts/200-core-language/070-view-selection.adoc`

|`chapters/12-profile-view.adoc`
|`parts/200-core-language/080-profile-view.adoc`

|`chapters/13-path-view.adoc`
|`parts/200-core-language/090-path-view.adoc`

|`chapters/14-subgraph-view.adoc`
|`parts/200-core-language/100-subgraph-view.adoc`

|`chapters/15-match-view.adoc`
|`parts/200-core-language/110-match-view.adoc`

|`chapters/16-table-scalar-view.adoc`
|`parts/200-core-language/120-table-scalar-view.adoc`

|`chapters/17-errors-completeness.adoc`
|`parts/200-core-language/130-errors-completeness.adoc`

|`chapters/18-ordering-stability.adoc`
|`parts/200-core-language/140-ordering-stability.adoc`

|`chapters/19-projection-request.adoc`
|`parts/300-projection-request-and-adapters/010-projection-request.adoc`

|`chapters/20-adapter-contract.adoc`
|`parts/300-projection-request-and-adapters/020-adapter-contract.adoc`

|`chapters/21-neo4j-adapter.adoc`
|`parts/300-projection-request-and-adapters/030-neo4j-adapter.adoc`

|`chapters/22-rdf12-adapter.adoc`
|`parts/300-projection-request-and-adapters/040-rdf12-adapter.adoc`

|`chapters/23-sparql12-adapter.adoc`
|`parts/300-projection-request-and-adapters/050-sparql12-adapter.adoc`

|`chapters/24-sdk-surface.adoc`
|`parts/400-sdk-and-developer-contract/010-sdk-surface.adoc`

|`chapters/25-document-api.adoc`
|`parts/400-sdk-and-developer-contract/020-document-api.adoc`

|`chapters/26-projector-api.adoc`
|`parts/400-sdk-and-developer-contract/030-projector-api.adoc`

|`chapters/27-language-bindings.adoc`
|`parts/400-sdk-and-developer-contract/040-language-bindings.adoc`

|`chapters/28-cli-and-fixtures.adoc`
|`parts/400-sdk-and-developer-contract/050-cli-and-fixtures.adoc`

|`chapters/29-verification.adoc`
|`parts/500-verification-examples-and-publishing-boundary/010-verification.adoc`

|`chapters/30-end-to-end-examples.adoc`
|`parts/500-verification-examples-and-publishing-boundary/020-end-to-end-examples.adoc`
|===

## Part intro 文件

当前 `book.adoc` 中的五段 partintro 文本移动为：

* `parts/100-problem-world-and-boundary/_partintro.adoc`
* `parts/200-core-language/_partintro.adoc`
* `parts/300-projection-request-and-adapters/_partintro.adoc`
* `parts/400-sdk-and-developer-contract/_partintro.adoc`
* `parts/500-verification-examples-and-publishing-boundary/_partintro.adoc`

本轮迁移只移动 partintro 文本，不扩写、不润色、不改变含义。

## 禁止事项

本轮不得执行以下操作：

* 不修改 GTP Core language 规则。
* 不修改 projection request、Adapter contract、SDK 或验证语义。
* 不修改 heading 显式 ID。
* 不新增或修改 `rel=`。
* 不新增或修改 role、layer、kind 或其他 heading metadata。
* 不扩展 glossary。
* 不修改 relation vocabulary。
* 不修改 bibliography 或 index 语义。
* 不保留旧 `chapters/` 文件副本或兼容 stub。
* 不新增 abstract、colophon、dedication、acknowledgments。
* 不新增 `README.md` 或其他长期维护文件。

## 验证命令

以下命令在 `/home/t103o/workbench/projects/GraphTextProjection/docs` 执行：

[source,bash]
----
pnpm run test
pnpm run build:adoc
pnpm run build:books
----

RDF projection 在 `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree` 执行：

[source,bash]
----
mkdir -p /home/t103o/workbench/tmp/gtp-core-audit
pnpm dev /home/t103o/workbench/projects/GraphTextProjection/docs/books/06-gtp-core/book.adoc \
  --mode book-entry \
  --document-root /home/t103o/workbench/projects/GraphTextProjection/docs \
  --format rdf12 \
  > /home/t103o/workbench/tmp/gtp-core-audit/06-gtp-core.ttl
----

## 验收标准

本轮完成时必须满足：

* `chapters/` 目录不再承载正文 chapter 文件。
* `parts/100-...` 到 `parts/500-...` 五个 part 目录存在。
* 每个 part 目录包含 `_partintro.adoc`。
* `book.adoc` include 路径全部指向 `parts/...`、`frontmatter/...` 或 `backmatter/...`。
* 30 个正文 chapter 文件全部出现在 `parts/` 下。
* part 目录使用 `100`、`200`、`300`、`400`、`500` 编排号。
* part 内 chapter 使用 `010` 递增编排号。
* `pnpm run test` 通过。
* `pnpm run build:adoc` 通过。
* `pnpm run build:books` 通过。
* RDF projection 通过。
* 本地 xref missing target 为 0。
* 显式 anchor duplicate 为 0。
* 所有 `rel=` 值属于 relation vocabulary。
* role、layer、named attributes 值仍受控。
* glossary required terms 仍全部存在。
* RDF 中旧 `books/06-gtp-core/chapters/` relativePath 命中为 0。
* RDF 中新 `books/06-gtp-core/parts/` relativePath 存在。
* 普通 `aat:references` 仍存在。
* 工作树中只有本轮应提交文件发生变化；提交使用 `git commit --only` 限定路径。

## 执行批次

### Batch 00：对象语言修复收口

上一轮审核发现的三个对象语言修复先单独提交，不混入目录迁移。

### Batch 01：计划文件提交

提交本计划文件，作为本轮迁移依据。

### Batch 02：目录迁移

使用 `git mv` 执行章节迁移，新增 `_partintro.adoc`，更新 `book.adoc` include。该批不修改章节正文。

### Batch 03：完整审计

运行构建、RDF projection 和源码审计。若发现结构遗漏，只做最小修复。

### Batch 04：最终收口

确认提交链、工作树状态和验收标准，通知用户本轮完成状态。
