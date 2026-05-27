# AsciiDoc Multi-Book Workspace

本目录在一个共享 pnpm / Asciidoctor 环境下维护多本独立 AsciiDoc book，并承载 Graph Text Projection 的正式书稿。

单本书模板见 `../asciidoc-book-workflow/`。本目录的基本单位是 book：每本书都有自己的 `book.adoc`，根目录提供统一依赖、统一构建和总目录。

## 目录结构

```text
catalog.adoc          # 多本书总入口
books/                # 每个一级子目录是一本独立 AsciiDoc book
shared/               # 跨书共享属性和图片
scripts/              # 工作区级构建脚本
package.json          # 整个工作区唯一的 Node 依赖入口
```

每本书内部保持普通 AsciiDoc book 结构：

```text
books/01-foundations/
├── book.adoc
├── frontmatter/
├── chapters/
├── backmatter/
└── assets/images/
```

## 统一依赖环境

依赖属于工作区。根目录的一套 `package.json` 固定 Asciidoctor 和 reducer 版本，多本书共享这套工具链。

这样做避免每本书重复维护依赖和 lockfile，同时保留每本书自己的书稿入口。

## 书目

- `books/01-foundations/`：展示单书边界、book 内部 part、跨书引用基础。
- `books/02-practice/`：展示工作区构建、共享资源和引用第一本书。
- `books/03-reference/`：展示结构选择表、常见 AsciiDoc 模式和 Antora 站点化路线。
- `books/04-upper-volume/`：展示“上册作为独立书”。
- `books/05-lower-volume/`：展示“下册作为独立书”，并引用上册。
- `books/06-gtp-core/`：Graph Text Projection (GTP) Core 设计规范。

## book 内部的 part

AsciiDoc 的 `book` doctype 支持 part。文档标题之后继续出现的 level 0 标题，也就是 `= 第一部`，会作为 part。

`books/01-foundations/book.adoc` 展示 part 结构：

```asciidoc
= 多书工作区示例：基础结构
:doctype: book

= 第一部：单书边界

include::chapters/01-book-boundary.adoc[]

= 第二部：书内结构

include::chapters/02-parts-inside-book.adoc[]
```

part 适合表达同一本书内部的“第一部、第二部、上卷、下卷”。如果上册和下册需要独立发布，则应拆成两本独立 book。

## 上册与下册

本示例同时展示两种情况：

- 同一本书内部的“第一部、第二部”：见 `books/01-foundations/book.adoc` 的 part。
- 可独立发布的上册和下册：见 `books/04-upper-volume/book.adoc` 和 `books/05-lower-volume/book.adoc`。

判断标准是书籍边界。若上册和下册各自有前言、章节、参考资料和构建产物，就按两本书组织。

## 跨书引用

Asciidoctor 支持 document-to-document cross reference。跨书引用写向 AsciiDoc 源文件：

```asciidoc
xref:../01-foundations/book.adoc#book-boundary[基础结构书的“单本书边界”]
```

转换为 HTML 时，Asciidoctor 会把目标后缀改为 `.html`。

`books/02-practice/chapters/03-reference-foundations.adoc` 展示实践书引用基础结构书。`books/05-lower-volume/chapters/01-lower-opening.adoc` 展示下册引用上册。

被其他书引用的位置建议使用显式 ID：

```asciidoc
[#book-boundary]
== 单本书边界
```

显式 ID 适用于跨书引用目标；普通标题可继续使用 Asciidoctor 的自动 ID。

## 共享资源

每本书自己的图片放在自己的 `assets/images/` 下。真正跨书共享的图片放在 `shared/images/`。

构建时，`scripts/copy-assets.mjs` 会把资源复制到对应输出目录：

```text
build/html/books/<book-id>/assets/
build/html/shared/images/
```

## 书内返回总目录

构建后的每本书 HTML 会在左侧目录顶部加入“书库首页”链接，指向 `build/html/catalog.html`。

这个入口由 `scripts/add-home-links.mjs` 在构建后统一注入。它只影响 HTML 产物，不改变书稿源文件。

## 单文件 ADOC 输出

工作区提供纯文本 ADOC 投影。`catalog.adoc` 生成一个首页文件；每个 `books/<book-id>/book.adoc` 生成一份独立书籍文件。

```bash
pnpm run build:adoc
```

输出文件：

```text
build/adoc/catalog.adoc
build/adoc/books/01-foundations.adoc
build/adoc/books/02-practice.adoc
build/adoc/books/03-reference.adoc
build/adoc/books/04-upper-volume.adoc
build/adoc/books/05-lower-volume.adoc
build/adoc/books/06-gtp-core.adoc
```

这些文件是入口文件的 include 展开结果。它们保留多书边界，不把多本书合并成一个超级 book；图片宏和跨书 xref 保持文本语义，不复制图片资源。

## 运行

安装依赖：

```bash
pnpm install
```

运行脚本测试：

```bash
pnpm run test
```

构建全部产物：

```bash
pnpm run build
```

输出入口：

```text
build/adoc/catalog.adoc
build/html/catalog.html
```

每本书的输出：

```text
build/adoc/books/01-foundations.adoc
build/adoc/books/02-practice.adoc
build/adoc/books/03-reference.adoc
build/adoc/books/04-upper-volume.adoc
build/adoc/books/05-lower-volume.adoc
build/adoc/books/06-gtp-core.adoc
build/html/books/01-foundations/book.html
build/html/books/02-practice/book.html
build/html/books/03-reference/book.html
build/html/books/04-upper-volume/book.html
build/html/books/05-lower-volume/book.html
build/html/books/06-gtp-core/book.html
```

## Antora 站点化路线

本示例保持 book-first：每本书有自己的 `book.adoc`，并输出连续 HTML。

当出现以下需求时，可以考虑 Antora：

- 希望每本书拆成多页面网页。
- 需要站点导航、版本切换、站内搜索。
- 跨书引用非常多，希望使用 Antora resource ID。

Antora 路线适合更大的文档站；本示例的默认路线仍是多本独立 book 的共享工作区。

## 参考资料

- Asciidoctor Book Parts: https://docs.asciidoctor.org/asciidoc/latest/sections/parts/
- Asciidoctor Document to Document Cross References: https://docs.asciidoctor.org/asciidoc/latest/macros/inter-document-xref/
- Asciidoctor Include Directive: https://docs.asciidoctor.org/asciidoc/latest/directives/include/
- Antora Xref Macros and Page Links: https://docs.antora.org/antora/latest/page/xref/
