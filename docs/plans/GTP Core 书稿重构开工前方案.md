# GTP Core 书稿重构开工前方案

我已经完整阅读了三组材料，并做了工具链验证：

第一组是目标书 `projects/GraphTextProjection/docs/books/06-gtp-core/`。这本书当前共有 36 个 AsciiDoc 文件：`book.adoc`、1 个 frontmatter、30 个 chapters、4 个 backmatter。我按入口书稿、前言、章节、SDK/API、示例、术语表、项目身份、相邻对象、参考资料的顺序读完了全部内容。

第二组是参考模板 `micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/00-book-anatomy/`。这个模板明确展示了 book 的结构角色：`[abstract]`、`[colophon]`、`[dedication]`、`[preface]`、`[acknowledgments]`、part、chapter、appendix、`[glossary]`、`[bibliography]`、`[index]`。目标书不是必须照搬所有前置材料，但需要采用模板体现出来的结构纪律，特别是后置材料不能都混在 appendix 语义里。

第三组是 `micheng-ts/projects/asciidoc-abundant-tree/samples/base.md` 和相关工具链实现。我确认了 xref 投影规则：没有 `rel` 时，xref 默认成为 `aat:references`；有 `rel=depends-on` 这类普通 token 时，会进入 `https://micheng.dev/ns/asciidoc-relation#depends-on`；xref edge 会成为 `aat:XrefEdge`，并通过 `rdf:reifies` 连接到标题之间的主 relation triple。标题 attrlist 的手动 ID 会成为 `aat:addressLabel`，role 会成为 `aat:role`，named attributes 会成为 `aat:` 命名空间下的直接字段。这个事实决定了目标书的交叉引用不能只做“能跳转”的链接，而要把规范内部关系写成可查询的边。

我还做了机械审计。当前目标书有 213 个 heading，但只有 23 个显式锚点；有 45 个 xref，全部没有 `rel`；没有重复锚点；有 1 个本地引用无法稳定绑定：`chapters/03-design-discipline.adoc` 第 49 行的 `<<_参考资料>>`。这不是 Asciidoctor 构建层面的失败，但在 RDF heading projection 中会成为一个没有 target heading 的 `aat:XrefEdge`。我运行了 `pnpm run test`，10 个文档构建脚本测试全部通过；运行了 `pnpm run build:adoc`，生成了 `build/adoc/books/06-gtp-core.adoc`，2627 行。随后用 `asciidoc-abundant-tree` 对 `book.adoc` 以 book-entry 模式生成 RDF12 投影，第一次以单本书目录作为 document root 失败，因为 `../../shared/attributes.adoc` 在书目录外；改用 `projects/GraphTextProjection/docs` 作为 document root 后成功，输出 `tmp/gtp-core-audit/06-gtp-core.ttl`，7666 行。该投影中有 213 个 `aat:Heading`，45 个 `aat:XrefEdge`，44 个 xref edge 被 reify 成默认 `aat:references`，1 个未绑定，`aat:rel` 字段为 0，`rel:` 命名空间关系为 0。这就是当前基线。

## 我对这本书当前状态的判断

这本书不是“坏书”，也不是散乱笔记。它的问题是：规范内容已经长到可以支撑实现者写 parser、formatter、adapter、SDK 和 fixture，但书籍结构还停留在“章节文件集合”状态，没有完全升级为“可长期演化的规范书”。核心内容有明显的对象纪律：问题世界、当前对象、非目标、词法、文法、语义、view、adapter、projection request、SDK、验证、示例、术语表都有了。但这套内容之间的关系目前主要靠自然语言读者记忆，而不是靠稳定锚点、受控关系谓词、术语索引、结构角色和可执行审计维护。

最重要的问题不是文字好不好，而是可维护性边界。接下来这本书还会增加很多东西，如果现在继续往章节里加内容，短期能写，长期会出现四种损耗。第一，章节内小节没有显式锚点，后续只能引用章级锚点，读者和工具都无法精确定位规则。第二，所有 xref 都是默认 references，工具查询时无法区分“语法由词法约束”“Adapter 依赖 projection request”“示例演示某规则”“错误码定义某失败面”“SDK 暴露某对象模型”这些关系。第三，术语表只覆盖了少数核心术语，无法作为受控词表和写作纪律入口。第四，后置结构不够标准，glossary 被 `[appendix]` 包裹，缺少 index，bibliography 的锚点也没有被目标书内部稳定引用。

还有一个结构命名问题：章节文件编号存在重复和跳跃。`04-document-structure.adoc` 与 `04-project-scope-and-layers.adoc` 同时存在，`06-core-statements.adoc` 与 `06-lexical-contract.adoc` 同时存在；Adapter 章节编号是 `15-18`，但在书内被放入第三部，出现在 `30-projection-request` 后面；验证 `21` 与示例 `22` 被放到第五部。这些编号不会破坏构建，却会破坏维护者对书稿顺序的直觉。后续如果有多人协作、自动生成目录、脚本审计或批量重命名，重复编号会成为持续噪声。

这本书的真正重构目标不是“装饰目录”，而是建立一套可验证的书籍本体。也就是说，每个章节、每个核心小节、每个术语、每个交叉引用和每个后置材料都要有明确职责。没有职责的东西删掉或降级为普通说明；有职责的东西给稳定 ID、术语定义和关系谓词。这样后续新增内容时，不需要靠作者记忆判断“这个该放哪”，而可以通过对象边界判断：它是在定义 Core surface，还是在定义 Adapter 输入，还是在定义 SDK 暴露面，还是在说明验证，还是只是例子。

## 重构原则

我会按以下原则开工。

第一，先保留当前规范对象，不改变 GTP Core 语义。也就是说，第一轮重构不擅自改 `source`、`prefix`、`node`、`edge`、`stmt`、`prop`、`meta`、`warning`、`error`、view grammar、projection kind、Adapter 规则、错误码含义。第一轮主要处理书籍结构、锚点、关系、术语、索引、交叉引用和可审计性。

第二，所有结构增强都要服务未来维护，不做装饰性复杂化。比如不会给每一个自然段都加锚点；会给章、核心小节、规则表、错误码表、术语表入口、谓词表入口、示例入口加稳定锚点。不会给所有 xref 都加 `rel`；只有当引用关系能回答一个明确查询时才加。普通“顺手看一下”的链接保留默认 references。

第三，受控词表必须分层。这里至少有三套词表，不能混成一套：标题元数据词表、xref 关系谓词词表、GTP Core 领域术语表。标题元数据描述“这个 heading 是什么类型的书内对象”；xref `rel` 描述“这个 heading 与另一个 heading 之间是什么关系”；术语表描述“规范词语在本书中的含义”。三者都进入工具链投影，但作用不同。

第四，显式锚点要稳定、英文、短、可迁移。当前已经有章级锚点如 `lexical-contract`、`adapter-contract`、`projection-request`，这些应该保留。新增小节锚点应以章锚点为前缀，例如 `lexical-contract-string`、`grammar-view`, `errors-gtp001-unknown-ref`、`projection-request-required-fields`。不要依赖中文标题自动生成的 `_参考资料` 这类 ID，因为它对工具链和跨语言维护都不稳定。

第五，正文写作要采用对象语言。规范文本里不能用阶段词、过程词或“以后再说”来替代对象边界。目标书当前在这方面总体做得很好，尤其是“过程语汇限制”一章已经明确禁止 `auto`、`prefer`、`best effort` 和 view guessing。重构时要继续保持这个纪律：新增的词表、索引、引用说明都不能写成帮助页面，也不能写成作者自我管理记录。

第六，例子必须继续作为 satellite，而不是规则本体。当前 `22-end-to-end-examples.adoc` 很有价值，但如果后续新增示例，一定要能反向链接到它演示的规则。示例不能发明未在规则章节出现的行为；如果示例需要新行为，先回到规则章节定义。

## 书籍结构重构设计

我会把 `book.adoc` 调整为更接近模板书的规范结构，但不盲目补齐献辞、致谢这类不必要材料。建议目标结构是：

前置材料：保留 `[preface]`，新增 `[abstract]` 可以考虑，但如果内容与前言重复，就不加。当前前言已经承担了“本书覆盖什么、面向谁、不替代什么”的职责，但它有点像 abstract 与 preface 混合。我的处理会是：如果第一轮只做健康化，先不拆；如果要完整规范书形态，可以新增 `frontmatter/abstract.adoc`，用 3 到 5 句说明本书覆盖范围，把前言保留给阅读边界和使用方式。

正文部分：保留五部结构，但需要让各部的职责更稳定。第一部是问题世界与对象边界；第二部是 Core language；第三部是 projection request 与 Adapter；第四部是 SDK；第五部是验证、示例和发布边界。这个大结构是成立的。需要处理的是章节文件编号与 include 顺序的矛盾。我的计划不是马上大规模改名，而是先生成一张章节清单和目标编号表，然后分一次提交做文件重命名与 include 更新。目标是让文件编号和书内顺序一致，例如 `04-project-scope-and-layers` 可以保留在第一部，`05-document-structure` 进入第二部，后续词法、语句、文法、语义顺延；Adapter 章节也应根据书内位置统一编号。这样维护者看文件树就能理解阅读顺序。

后置材料：`glossary.adoc` 应使用 `[glossary]`，`bibliography.adoc` 应使用 `[bibliography]`，相邻对象和项目身份可以作为 appendix 或普通 backmatter chapter，但不要把 glossary 当 appendix。建议新增 `backmatter/index.adoc`，至少提供索引入口和说明；正文中对关键术语加 AsciiDoc index term 宏，例如 `(((projection kind)))`、`(((Adapter contract)))`、`(((lexical contract)))`。索引不是为了装饰，而是为了大型书稿中定位概念。

参考资料：当前 bibliography 只有条目，没有稳定章节锚点。应加显式锚点，例如 `[[bibliography]]`，并修复 `<<_参考资料>>` 为 `<<bibliography,参考资料>>`。书内引用坐标章节需要引用 bibliography 时，可以用普通 references 或语义谓词 `rel=cites`，具体取决于该 xref 是不是要进入关系图查询。

## 交叉引用设计

这里是本次最关键的部分。工具链默认无 `rel` 时就是 `aat:references`，所以我不会强行给每个 xref 都写 `rel`。应当只给具有明确关系语义的 xref 加受控谓词。否则关系图会从“全是弱 references”变成“全是误导性的强关系”。

我建议建立本书自己的 `xref rel` 受控词表，先放在新的 backmatter 文件中，例如 `backmatter/relation-vocabulary.adoc`，或者并入 `glossary.adoc` 后半部分。更清楚的做法是单独文件，因为它不是术语定义，而是关系谓词定义。这个文件应包含：谓词 token、允许用在什么场景、source heading 应是什么类型、target heading 应是什么类型、不能表达什么、示例。它要作为作者约束，而不是工具链强制校验的幻想。

第一批谓词我建议如下：

`defines`：source heading 定义 target heading 所代表的术语、语句、错误码、view 或 API 对象。用得很少，因为大多数情况下定义是章节自身，不需要 xref。适合“术语表条目定义某章对象”这种反向链接，普通正文慎用。

`constrains`：source heading 对 target heading 的合法表面、边界、错误语义或行为施加约束。比如 `lexical-contract` 约束 `core-statements` 中 `prefix`、`edge`、`prop` 的词法边界；`ordering-stability` 约束 Adapter ID 分配。

`depends-on`：source heading 的规则成立需要 target heading 先成立。比如 `adapter-contract` 的 projection fulfillment 依赖 `projection-request` 和 `view-selection`；`projector-api` 依赖 `projection-request`。

`implements-contract`：source heading 是某个公共合约的 source-specific 实现或展开。比如 `neo4j-adapter`、`rdf12-adapter`、`sparql12-adapter` 相对于 `adapter-contract`。

`specializes`：source heading 是 target heading 的一种特化。比如 `profile`、`path`、`subgraph`、`match`、`table`、`scalar` 小节相对于 `view-selection`，或者 source-specific adapter 小节相对于通用 Adapter contract。

`uses-syntax-from`：source heading 的例子或语法片段使用 target heading 定义的表面。这个谓词要谨慎，主要用于 grammar 与 lexical contract 之间，不用于所有示例。

`diagnoses`：source heading 定义或引用某类错误诊断。比如词法错误章节指向 `errors-completeness` 中 `GTP010` 到 `GTP014`；projection request mismatch 指向 `GTP015` 到 `GTP020`。如果后续给每个错误码加锚点，这个关系会很有用。

`verifies`：source heading 的验证任务覆盖 target heading 的规则。比如 `verification` 中 parser round-trip 覆盖 document structure、lexical contract、ID uniqueness、edge direction、prop owner、stmt reifies、diagnostics。

`illustrates`：source heading 是 target heading 的示例。主要用于 `22-end-to-end-examples` 中各小节指向对应 view、adapter 或 diagnostic 规则。

`cites`：source heading 使用 target bibliography entry 作为引用坐标。只有当书内正文直接把某资料作为判断坐标时使用。普通参考资料列表本身不需要 xref 回正文。

`excludes`：source heading 将 target heading 归档为非目标或相邻对象。这个谓词要非常少用。它适合 `adjacent-objects` 或 `object-and-nongoals` 指向 Pretty Skin、Graphviz、Mermaid、Agent runtime 等相邻对象。如果 target 没有 heading，就先不要造引用。

`names`：source heading 规定 target heading 或项目对象的公共命名。适合 `project-identity` 指向 GTP Core、SDK/API layer、Adapter contract 等。

其中 `depends-on`、`constrains`、`implements-contract`、`verifies`、`illustrates` 会是最常用的强关系。`defines`、`cites`、`excludes`、`names` 要克制使用。

我会避免的谓词包括：`related-to`、`see-also`、`mentions`、`about`。这些太弱，和默认 references 没区别。默认 references 已经能表达普通提及；新谓词必须提供查询收益。

## 标题元数据与受控角色设计

除了 xref `rel`，还需要标题 attrlist 的受控角色。工具链会把 `[#id.role, status=active]` 中的 role 投影为 `aat:role`，named fields 投影为 `aat:status` 等。我的建议是只给稳定结构节点加 role，不给每个小节都加。第一轮目标是：章级 heading、关键小节、术语表、谓词表、错误码分组、示例小节、后置材料。

建议 role 词表如下：

`.part-map` 或不使用 role：part 本身在 book.adoc 中已经由 level 0 section 表达，不一定需要 role。

`.concept`：定义问题世界、当前对象、消费者动作、构成性条件、相邻对象等概念性对象的章节或小节。

`.contract`：定义公共合约或输入输出职责的章节，例如 Adapter contract、projection request、Projector API、Structured Document API。

`.surface`：定义 canonical surface 或语句表面的章节，例如 document structure、core statements、view sections。

`.grammar`：文法章节或与语法产生式直接相关的小节。

`.semantics`：定义投影语义、ID 绑定、关系方向、属性归属、诊断语义的小节。

`.adapter`：source-specific Adapter 章节。

`.api`：SDK/API 相关章节。

`.diagnostic`：错误、warning、错误码、projection diagnostics 相关小节。

`.verification`：验证方法、fixture、snapshot、完成判断相关小节。

`.example`：端到端示例小节。

`.vocabulary`：术语表、关系谓词表、标题角色词表。

`.boundary`：非目标、相邻对象、发布边界、工程发布层等边界章节。

字段方面建议使用 `kind`、`status`、`layer`、`owner` 这几个足够了，不要泛滥。`kind` 用于更细对象类型，`status=active` 表示当前规范有效，`layer=core|adapter|sdk|verification|publishing|adjacent` 表示层位。不要把字段当正文摘要用。

## 术语表设计

当前术语表已有 GTP、GTP Core、Adapter、Projection、Canonical surface、Text surface、View、Projection request、Projection kind、Observation intent、Node、Edge、Statement、Property、Pretty Skin、Structured Document API、Context packer、Evidence address。这是一个起点，但不够支撑全书维护。

我会把术语表扩成几组，而不是按字母散排。建议分组：

核心对象组：GTP、GTP Core、GTP Core document、Canonical surface、Text surface、Header、View、Section、Statement、Diagnostic view。

词法与语法组：ID、Term、Angle term、Predicate、Value、String、Variable、Prefix reference、Lexical contract、Grammar。

语句与语义组：Node、Edge、Statement、Property、Meta、Warning、Error、ID binding、View-local scope、Edge direction、Property ownership、Completeness。

投影请求与 Adapter 组：Projection、Projection request、Projection kind、Source result、Query text、Projection parameters、Adapter、Source semantics archiving、Projection mismatch、Adapter loss。

View 组：Profile view、Path view、Subgraph view、Match view、Table view、Scalar view。

Source-specific 组：Neo4j Adapter、RDF 1.2 Adapter、SPARQL 1.2 Adapter、RDF term、Triple term、Reifier、Named graph、SPARQL binding。

SDK 与验证组：SDK Surface、Structured Document API、Projector API、Language binding、CLI、Fixture、Snapshot stability、Parser round-trip、Conformance、Language model extraction evaluation。

边界组：Pretty Skin、Inspector、Context packer、Agent runtime、Tool call envelope、Evidence address、Prompt wrapper、Graph layout、Query execution plan projection。

每个术语定义要遵守一个约束：不要写教程，不要写历史，不要写“以后会支持”。定义要说明这个术语在本书里的对象边界。比如 `Projection kind` 不只是“一个字段”，而是 Adapter 投影前必须确定的闭合枚举；`Observation intent` 不属于 GTP Core canonical surface，只能由 tool schema 映射为 projection kind；`Pretty Skin` 是相邻对象，不能改变 Core semantics。

## 具体实施安排

我会分批做，不会一口气把全部文件改成不可审查的大提交。

第一批：结构基线与后置角色修复。修改 `book.adoc`，把 glossary 改为 `[glossary]`，bibliography 保持 `[bibliography]` 并给 bibliography 文件加 `[[bibliography]]`。如果新增 index，就加 `[index] include::backmatter/index.adoc[]`。修复 `<<_参考资料>>` 为稳定引用。验证：`pnpm run test`、`pnpm run build:adoc`、`pnpm run build:books`，再用 `asciidoc-abundant-tree` 生成 RDF12，确认未绑定 xref 从 1 降为 0。

第二批：章节锚点和文件编号整理。先生成目标编号映射，再执行文件重命名和 include 更新。重命名只服务书内顺序，不改正文语义。每个 chapter 保留原有章级锚点，避免外部链接断裂。新增关键小节锚点，优先覆盖：词法契约各小节、核心语句各小节、文法解释、Core 语义各小节、Projection request 字段、Adapter 职责、错误码分组、验证方法、示例小节。验证：构建与 RDF 投影；机械扫描重复锚点、缺失本地 xref。

第三批：关系谓词受控词表。新增 `backmatter/relation-vocabulary.adoc`，定义 `depends-on`、`constrains`、`implements-contract`、`specializes`、`uses-syntax-from`、`diagnoses`、`verifies`、`illustrates`、`cites`、`excludes`、`names` 的使用边界。把该文件纳入 `book.adoc` 的 backmatter，role 使用 `.vocabulary`。验证：RDF 投影中应出现受控谓词定义 heading，普通 xref 不会被误判。

第四批：交叉引用语义化。只给高价值 xref 添加 `rel`。第一轮处理以下关系：`04-project-scope-and-layers` 指向 document structure、lexical contract、core semantics、ordering stability 等的关系；`adapter-contract` 指向 projection request、view selection、ordering stability、lexical contract 的关系；`projector-api` 指向 projection request 的关系；`verification` 指向被验证规则的关系；`end-to-end-examples` 指向其演示的 view/adapter/diagnostic。验证：RDF 投影中 `rel:` 谓词数量从 0 增加，默认 `aat:references` 仍保留在普通提及关系上。

第五批：术语表扩展与索引。扩展 `backmatter/glossary.adoc`，按术语组整理。给术语表自身加稳定锚点，可以使用 `[[term-projection-kind]]` 这类锚点。正文中对关键术语加索引词宏，新增或完善 `backmatter/index.adoc`。验证：构建输出正常；RDF 投影中术语表 heading 可查询；索引不会污染正文语义。

第六批：标题元数据。给关键 heading 添加 attrlist role 和少量 named attributes。先从章级和关键小节做起，不对全部 213 个 heading 一次性铺满。验证 RDF 中 `aat:role`、`aat:layer` 等字段可查询，而且不会把正文变成元数据噪声。

第七批：规范文本审计。按 `semantic-writing-discipline` 的规则检查新增文本和高风险旧文本：对象定义是否混入过程叙述；例子是否替代规则；排除语句是否过多；术语是否漂移。这个批次可以只改少量句子，不做大规模文风重写。

第八批：最终审计与提交整理。跑完整文档构建、RDF 投影、锚点/xref 扫描、未绑定 xref 扫描、谓词值扫描、术语覆盖扫描。每批提交用 `git commit --only -m "..." -- <paths>`，避免 workbench 里其他项目或别人 staged 内容混进来。新文件要先 `git add`，但提交仍用 `--only` 指定路径。

## 开工前我会固定的审计脚本

我会在 `tmp/gtp-core-audit/` 里保留一次性审计输出，不把它们提交。审计内容包括：

锚点审计：统计 `[[...]]`、`[#...]`，检查重复锚点。

xref 审计：抽取 `xref:...[]` 和 `<<...>>`，检查本地 target 是否有显式锚点或可绑定 target。

谓词审计：抽取所有 `rel=...`，检查是否属于 relation vocabulary。

RDF 投影审计：生成 Turtle，统计 `aat:Heading`、`aat:XrefEdge`、`rdf:reifies`、`aat:references`、`rel:` 谓词、未绑定 xref edge。

结构审计：检查 `book.adoc` include 顺序是否与文件编号一致，后置材料是否有 `[glossary]`、`[bibliography]`、`[index]`。

术语审计：从 glossary 抽取定义列表 term，与正文高频核心词对照，找未定义但高频的规范术语。

这些脚本第一轮可以作为一次性命令，后续如果你觉得有价值，再把它们提升到 `docs/scripts/` 和测试里。第一轮我不会擅自增加长期脚本，避免把重构扩大成工具开发。

## 风险与处理

最大风险是过度语义化。不是每个链接都应该有强谓词。比如一句“见 lexical contract”有时只是普通导航，有时才是“本规则由 lexical contract 约束”。我会按消费者查询动作判断：如果未来查询“哪些章节受 lexical contract 约束”时这个边有用，就加 `rel=constrains` 或反向合适关系；如果只是读者顺手跳转，就保留默认 references。

第二个风险是锚点过密。213 个 heading 全部加手动锚点也可以，但维护成本高。第一轮只给稳定规则节点加锚点，自动生成 ID 可以继续服务普通小节。后续某小节被频繁引用，再升级为显式锚点。

第三个风险是术语表变成小百科。术语表应定义本书内对象，不解释 RDF、SPARQL、Neo4j 的完整外部知识。外部标准术语只写本书使用边界，并引用 bibliography。否则术语表会膨胀成替代标准文档，这是 GTP Core 明确不做的事情。

第四个风险是文件重命名导致历史 diff 变大。我会把重命名和正文编辑分开提交，先纯移动，再内容修改。这样 review 时能区分“路径变化”和“规范变化”。

第五个风险是工具链投影的 document root。目标书 include 了 `docs/shared/attributes.adoc`，所以 RDF book-entry 投影必须以 `projects/GraphTextProjection/docs` 为 document root。以后审计命令要固定这一点，不能以 `books/06-gtp-core` 为 root。

## 我准备先做的第一步

如果你确认这个方向，我会先做第一批：后置结构角色修复、bibliography 锚点、`<<_参考资料>>` 修复、可选 index 文件。这个批次小、可验证、风险低，而且能立刻把当前唯一未绑定 xref 清掉。完成后我会给出构建和 RDF 投影统计，再进入第二批编号与锚点整理。

我不会在第一批里改 GTP Core 语义，不会碰 source/statement/view/adapter 规则，不会把所有 xref 一次性塞满 rel，也不会把术语表扩成大百科。先把书籍结构地基修正，再逐批增强关系图和词表。

## 执行期补充：协作结构与当前状态

本节是执行期调度、实现与审核的共同依据。后续 specialized executor 和 reviewer 必须先阅读本文件全文，再按各自任务包读取指定资料。本节不替代前文设计判断；它把已批准设计转化为可派发、可审核、可回挂证据的运行时对象。

当前协作结构采用单一 principal coordinator、多 specialized executor 的模式。Principal coordinator 只做调度、任务包封装、证据回收和状态推进判断；不再直接实现书稿，也不直接承担审核。Builder 继续复用既有 subagent `Boole`，保持局部上下文连续。Reviewer 使用新 subagent，按每批 review package 独立读取依据、检查提交和验证证据。Reviewer 不直接修复；发现问题时由 principal coordinator 打回 builder 修复。

当前已经完成并通过审核的提交：

* `0cf1ba5 docs: repair GTP core backmatter structure`
** Batch 01。修复 GTP Core 书籍后置结构角色，将 glossary 改为 `[glossary]`，为 bibliography 添加稳定锚点，添加最小 index，并把 `<<_参考资料>>` 改为 `<<bibliography,参考资料>>`。
** 独立审核结果：通过。RDF 投影中未绑定 xref 从 1 降为 0，未提前引入 `rel=`。

* `dcfb75f docs: align GTP core chapter filenames with book order`
** Batch 02A。将章节文件编号整理为与 `book.adoc` include 顺序一致，26 个章节文件均为 100% rename，`book.adoc` 只更新 include 路径。
** 独立审核结果：通过。旧章节文件名在 RDF `relativePath` 中命中为 0，新章节文件名全部命中，未绑定 xref 仍为 0。

当前仓库状态要求：

* `docs/plans/GTP Core 书稿重构开工前方案.md` 是本轮执行与审核的 source of truth，必须提交后再作为 reviewer 依据使用。
* `docs/plans/` 在 Batch 01 和 Batch 02A 中未提交；本次补充后应作为单独过程提交进入仓库。
* 后续每个 batch 必须形成独立 commit。不得把多个 batch 混进一个提交。
* Builder 每批完成后停止，报告 commit SHA、文件清单、验证命令和风险说明。
* Reviewer 每批只审核对应 commit 范围，不审未来批次。

## 资源地图

目标仓库：

* `/home/t103o/workbench/projects/GraphTextProjection`

目标书：

* `docs/books/06-gtp-core/book.adoc`
* `docs/books/06-gtp-core/frontmatter/preface.adoc`
* `docs/books/06-gtp-core/chapters/`
* `docs/books/06-gtp-core/backmatter/`

已完成后的章节文件基线：

* `chapters/01-problem-world.adoc`
* `chapters/02-object-and-nongoals.adoc`
* `chapters/03-design-discipline.adoc`
* `chapters/04-project-scope-and-layers.adoc`
* `chapters/05-document-structure.adoc`
* `chapters/06-lexical-values.adoc`
* `chapters/07-lexical-contract.adoc`
* `chapters/08-core-statements.adoc`
* `chapters/09-grammar.adoc`
* `chapters/10-core-semantics.adoc`
* `chapters/11-view-selection.adoc`
* `chapters/12-profile-view.adoc`
* `chapters/13-path-view.adoc`
* `chapters/14-subgraph-view.adoc`
* `chapters/15-match-view.adoc`
* `chapters/16-table-scalar-view.adoc`
* `chapters/17-errors-completeness.adoc`
* `chapters/18-ordering-stability.adoc`
* `chapters/19-projection-request.adoc`
* `chapters/20-adapter-contract.adoc`
* `chapters/21-neo4j-adapter.adoc`
* `chapters/22-rdf12-adapter.adoc`
* `chapters/23-sparql12-adapter.adoc`
* `chapters/24-sdk-surface.adoc`
* `chapters/25-document-api.adoc`
* `chapters/26-projector-api.adoc`
* `chapters/27-language-bindings.adoc`
* `chapters/28-cli-and-fixtures.adoc`
* `chapters/29-verification.adoc`
* `chapters/30-end-to-end-examples.adoc`

参考结构模板：

* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/00-book-anatomy/book.adoc`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/00-book-anatomy/backmatter/glossary.adoc`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/00-book-anatomy/backmatter/bibliography.adoc`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-multi-book-workspace/templates/default-workspace/books/00-book-anatomy/backmatter/index.adoc`

交叉引用与 RDF 投影依据：

* `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree/samples/base.md`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree/docs/bookshelf/books/06-rdf12-line-projection/chapters/05-xref-edge.adoc`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree/docs/bookshelf/books/06-rdf12-line-projection/chapters/06-payload-and-attribute.adoc`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree/src/rdf12-projection/relation-predicate.ts`
* `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree/src/rdf12-projection/xref-projector.ts`

文档构建入口：

* `/home/t103o/workbench/projects/GraphTextProjection/docs/package.json`
* `/home/t103o/workbench/projects/GraphTextProjection/docs/scripts/build-adoc.mjs`
* `/home/t103o/workbench/projects/GraphTextProjection/docs/scripts/build-books.mjs`

临时审计目录：

* `/home/t103o/workbench/tmp/gtp-core-audit/`

临时审计输出不得提交。

## 全局执行约束

所有 builder 和 reviewer 必须遵守以下约束：

* 不创建 worktree，不 fork 仓库。
* 不扫描与本任务无关的用户目录或系统目录。
* 不修改 `docs/build/`、`node_modules/`、`tmp/` 或外部参考项目。
* 不修改 GTP Core language 语义，除非对应 batch 明确授权。
* 不使用阶段词替代规范对象边界。
* 不把普通 references 全部强行改成 `rel=`。
* 不把术语表写成外部标准百科。
* 不把 relation vocabulary 当成工具链已经强制校验的运行时事实；它是作者约束和审核依据。
* 提交时使用 `git commit --only -m "..." -- <paths>`，并明确提交路径。
* 新文件需要先 `git add`，但提交仍必须使用 `--only` 限定路径。
* 每批完成后 builder 必须停下；reviewer 通过后 principal coordinator 才能派下一批。

## 全局验证命令

除非具体 batch 另有说明，builder 和 reviewer 都应使用以下验证命令。命令 1 到 3 在 `/home/t103o/workbench/projects/GraphTextProjection/docs` 执行：

[source,bash]
----
pnpm run test
pnpm run build:adoc
pnpm run build:books
----

RDF 投影命令在 `/home/t103o/workbench/micheng-ts/projects/asciidoc-abundant-tree` 执行：

[source,bash]
----
mkdir -p /home/t103o/workbench/tmp/gtp-core-audit
pnpm dev /home/t103o/workbench/projects/GraphTextProjection/docs/books/06-gtp-core/book.adoc \
  --mode book-entry \
  --document-root /home/t103o/workbench/projects/GraphTextProjection/docs \
  --format rdf12 \
  > /home/t103o/workbench/tmp/gtp-core-audit/06-gtp-core.ttl
----

源码级 xref/anchor 审计必须确认：

* 本地 xref missing target 数为 0。
* 显式 anchor duplicate 数为 0。
* 每批新增的 `rel=` 值均属于 relation vocabulary。

RDF 投影审计必须确认：

* `aat:XrefEdge` 数量符合预期。
* 未绑定 xref edge 数为 0，除非对应 batch 明确接受未绑定状态。
* Batch 03 前 `rel:` relation triples 必须为 0。
* Batch 04 起 `rel:` relation triples 必须只来自受控 `rel=`。
* `aat:references` 仍承担普通引用默认关系。
* `relativePath` 使用当前章节文件名。

## Reviewer 通用审核准则

Reviewer 每批必须独立完成以下检查：

1. 读取本计划文件全文，确认当前 batch 的目标、禁区和验证标准。
2. 读取 builder 提交 diff，不依赖 builder 总结。
3. 检查提交文件范围是否只包含 batch 授权路径。
4. 检查是否出现未授权语义改动。
5. 运行或复核全局验证命令；如果无法运行，必须说明原因并降级为 `DONE_WITH_CONCERNS` 或 `BLOCKED`。
6. 对照 batch done criteria 给出 `APPROVED`、`REJECT` 或 `APPROVED_WITH_CONCERNS`。
7. findings 必须包含文件路径和行号；不能只写笼统评价。

Reviewer 不得直接修改文件。Reviewer 发现问题后，由 principal coordinator 把修复任务打回 builder。

Reviewer 输出格式：

* `STATUS`: `APPROVED`、`APPROVED_WITH_CONCERNS`、`REJECT`、`BLOCKED`
* `REVIEWED_COMMIT`: commit SHA
* `SCOPE`: 本次审核覆盖的文件或路径
* `FINDINGS`: 按严重程度列出，必须有路径和行号
* `VERIFICATION`: 命令与结果
* `PROMOTION_RECOMMENDATION`: 是否建议进入下一批

## 剩余批次任务包

### Batch 02B：关键锚点补强

目标：为后续精确交叉引用和 RDF 查询补充稳定锚点。该批只增加锚点，不改正文语义，不添加 `rel=`，不扩展术语表。

允许修改：

* `docs/books/06-gtp-core/chapters/05-document-structure.adoc`
* `docs/books/06-gtp-core/chapters/06-lexical-values.adoc`
* `docs/books/06-gtp-core/chapters/07-lexical-contract.adoc`
* `docs/books/06-gtp-core/chapters/08-core-statements.adoc`
* `docs/books/06-gtp-core/chapters/09-grammar.adoc`
* `docs/books/06-gtp-core/chapters/10-core-semantics.adoc`
* `docs/books/06-gtp-core/chapters/11-view-selection.adoc`
* `docs/books/06-gtp-core/chapters/17-errors-completeness.adoc`
* `docs/books/06-gtp-core/chapters/19-projection-request.adoc`
* `docs/books/06-gtp-core/chapters/20-adapter-contract.adoc`
* `docs/books/06-gtp-core/chapters/29-verification.adoc`
* `docs/books/06-gtp-core/chapters/30-end-to-end-examples.adoc`

必须新增或确认存在的锚点：

* `[[document-structure-header]]`
* `[[document-structure-view]]`
* `[[document-structure-section]]`
* `[[document-structure-scope]]`
* `[[document-structure-closure]]`
* `[[lexical-values-id]]`
* `[[lexical-values-term]]`
* `[[lexical-values-predicate]]`
* `[[lexical-values-variable]]`
* `[[lexical-contract-line-boundary]]`
* `[[lexical-contract-structural-delimiters]]`
* `[[lexical-contract-string]]`
* `[[lexical-contract-angle-term]]`
* `[[lexical-contract-predicate]]`
* `[[lexical-contract-value]]`
* `[[lexical-contract-list-map-value]]`
* `[[lexical-contract-rdf-literal-suffix]]`
* `[[lexical-contract-prefix-reference]]`
* `[[lexical-contract-lexical-errors]]`
* `[[core-statements-source]]`
* `[[core-statements-prefix]]`
* `[[core-statements-node]]`
* `[[core-statements-edge]]`
* `[[core-statements-stmt]]`
* `[[core-statements-prop]]`
* `[[core-statements-meta]]`
* `[[core-statements-warning]]`
* `[[core-statements-error]]`
* `[[grammar-explanation]]`
* `[[core-semantics-id-binding]]`
* `[[core-semantics-edge-direction]]`
* `[[core-semantics-statement-semantics]]`
* `[[core-semantics-property-ownership]]`
* `[[core-semantics-completeness-semantics]]`
* `[[core-semantics-diagnostic-semantics]]`
* `[[core-semantics-source-boundary]]`
* `[[view-selection-profile]]`
* `[[view-selection-path]]`
* `[[view-selection-subgraph]]`
* `[[view-selection-match]]`
* `[[view-selection-table]]`
* `[[view-selection-scalar]]`
* `[[view-selection-projection-mismatch]]`
* `[[errors-completeness-result-complete]]`
* `[[errors-completeness-truncation]]`
* `[[errors-completeness-warning]]`
* `[[errors-completeness-error]]`
* `[[errors-completeness-core-codes]]`
* `[[errors-completeness-projection-diagnostics]]`
* `[[projection-request-required-fields]]`
* `[[projection-request-kind]]`
* `[[projection-request-conditional-parameters]]`
* `[[projection-request-query-text-source-result]]`
* `[[projection-request-mismatch]]`
* `[[projection-request-observation-intent]]`
* `[[adapter-contract-input]]`
* `[[adapter-contract-archiving]]`
* `[[adapter-contract-fulfillment]]`
* `[[adapter-contract-id-allocation]]`
* `[[adapter-contract-completeness]]`
* `[[adapter-contract-output]]`
* `[[adapter-contract-loss-declaration]]`
* `[[verification-parser-round-trip]]`
* `[[verification-adapter-fixture]]`
* `[[verification-llm-extraction-evaluation]]`
* `[[verification-bad-data-diagnostics]]`
* `[[verification-completion-judgment]]`
* `[[examples-neo4j-profile]]`
* `[[examples-neo4j-path]]`
* `[[examples-rdf12-reifier-subgraph]]`
* `[[examples-sparql-select-match]]`
* `[[examples-sparql-select-table]]`
* `[[examples-sparql-ask-scalar]]`
* `[[examples-truncated-subgraph]]`
* `[[examples-projection-mismatch-error]]`

Reviewer 重点：

* 锚点命名是否稳定、英文、短、可迁移。
* 是否只在标题前插入锚点。
* 是否没有改正文规则。
* 是否没有重复锚点。

### Batch 02C：source-specific、SDK、backmatter 锚点补强

目标：补充 Adapter source-specific 章节、SDK/API 章节、project identity、adjacent objects、glossary/index 的关键锚点。

允许修改：

* `docs/books/06-gtp-core/chapters/21-neo4j-adapter.adoc`
* `docs/books/06-gtp-core/chapters/22-rdf12-adapter.adoc`
* `docs/books/06-gtp-core/chapters/23-sparql12-adapter.adoc`
* `docs/books/06-gtp-core/chapters/24-sdk-surface.adoc`
* `docs/books/06-gtp-core/chapters/25-document-api.adoc`
* `docs/books/06-gtp-core/chapters/26-projector-api.adoc`
* `docs/books/06-gtp-core/chapters/27-language-bindings.adoc`
* `docs/books/06-gtp-core/chapters/28-cli-and-fixtures.adoc`
* `docs/books/06-gtp-core/backmatter/glossary.adoc`
* `docs/books/06-gtp-core/backmatter/project-identity.adoc`
* `docs/books/06-gtp-core/backmatter/adjacent-objects.adoc`
* `docs/books/06-gtp-core/backmatter/index.adoc`

必须新增或确认存在的锚点由 builder 根据标题和 Batch 02B 命名规则提出，但 reviewer 必须检查其一致性。推荐前缀：

* `neo4j-adapter-*`
* `rdf12-adapter-*`
* `sparql12-adapter-*`
* `sdk-surface-*`
* `structured-document-api-*`
* `projector-api-*`
* `language-bindings-*`
* `cli-fixtures-*`
* `project-identity-*`
* `adjacent-objects-*`
* `book-index`

Reviewer 重点同 Batch 02B。

### Batch 03：关系谓词受控词表

目标：新增关系谓词受控词表，作为后续 `rel=` 审核依据。该批只定义词表，不修改正文 xref。

允许修改：

* `docs/books/06-gtp-core/book.adoc`
* `docs/books/06-gtp-core/backmatter/relation-vocabulary.adoc`

要求：

* 在 `book.adoc` backmatter 中 include `backmatter/relation-vocabulary.adoc`。
* `relation-vocabulary.adoc` 使用稳定锚点 `[[relation-vocabulary]]`。
* 该文件标题使用 `== 关系谓词受控词表` 或等价对象标题。
* 定义以下谓词：`defines`、`constrains`、`depends-on`、`implements-contract`、`specializes`、`uses-syntax-from`、`diagnoses`、`verifies`、`illustrates`、`cites`、`excludes`、`names`。
* 每个谓词条目必须说明：谓词含义、允许使用场景、source heading 要求、target heading 要求、不得表达什么。
* 明确说明没有 `rel` 的 xref 仍表示普通 `aat:references`。
* 明确说明受控词表是作者约束，不声称工具链已经自动校验。

Reviewer 重点：

* 是否存在帮助页口吻、过程词、未来承诺。
* 每个谓词是否可操作、可审核。
* 是否没有提前修改正文 xref。

### Batch 04A：核心结构与合约 xref 语义化

目标：为高价值 xref 添加受控 `rel=`，只覆盖 Core language、projection request、Adapter contract、SDK API 的合约依赖关系。

允许修改：

* `docs/books/06-gtp-core/frontmatter/preface.adoc`
* `docs/books/06-gtp-core/chapters/02-object-and-nongoals.adoc`
* `docs/books/06-gtp-core/chapters/04-project-scope-and-layers.adoc`
* `docs/books/06-gtp-core/chapters/06-lexical-values.adoc`
* `docs/books/06-gtp-core/chapters/08-core-statements.adoc`
* `docs/books/06-gtp-core/chapters/09-grammar.adoc`
* `docs/books/06-gtp-core/chapters/20-adapter-contract.adoc`
* `docs/books/06-gtp-core/chapters/24-sdk-surface.adoc`
* `docs/books/06-gtp-core/chapters/26-projector-api.adoc`
* `docs/books/06-gtp-core/chapters/28-cli-and-fixtures.adoc`

允许使用的谓词：

* `depends-on`
* `constrains`
* `implements-contract`
* `uses-syntax-from`
* `names`

要求：

* 只给确实能回答结构查询的 xref 添加 `rel=`。
* 普通导航或顺手提及保留默认 references。
* 每个新增 `rel=` 必须属于 Batch 03 词表。

Reviewer 重点：

* 是否出现过度语义化。
* `rel` 方向是否符合 source heading 到 target heading 的语义。
* RDF 中 `rel:` triples 数量应大于 0，且值只来自受控词表。

### Batch 04B：验证、示例和诊断 xref 语义化

目标：为 verification、examples、diagnostics 相关 xref 添加受控 `rel=`。

允许修改：

* `docs/books/06-gtp-core/chapters/03-design-discipline.adoc`
* `docs/books/06-gtp-core/chapters/07-lexical-contract.adoc`
* `docs/books/06-gtp-core/chapters/17-errors-completeness.adoc`
* `docs/books/06-gtp-core/chapters/19-projection-request.adoc`
* `docs/books/06-gtp-core/chapters/29-verification.adoc`
* `docs/books/06-gtp-core/chapters/30-end-to-end-examples.adoc`

允许使用的谓词：

* `diagnoses`
* `verifies`
* `illustrates`
* `cites`
* `depends-on`
* `constrains`

要求：

* `verification` 章节中的验证任务应优先使用 `rel=verifies` 指向被验证规则。
* `end-to-end-examples` 中示例小节应优先使用 `rel=illustrates` 指向对应 view、adapter 或 diagnostic 规则。
* `03-design-discipline` 对 bibliography 的引用如果加 `rel`，只能使用 `cites`。
* 不要给 bibliography 列表反向链接正文。

Reviewer 重点同 Batch 04A，并特别检查示例是否没有反向改写规则。

### Batch 05：术语表扩展与索引词

目标：扩展 glossary 为规范书可维护术语表，并为正文关键术语添加索引词宏。

允许修改：

* `docs/books/06-gtp-core/backmatter/glossary.adoc`
* `docs/books/06-gtp-core/backmatter/index.adoc`
* 正文中需要添加索引词宏的 chapter 文件

术语表必须按以下组组织：

* 核心对象组
* 词法与语法组
* 语句与语义组
* 投影请求与 Adapter 组
* View 组
* Source-specific 组
* SDK 与验证组
* 边界组

术语表至少覆盖前文列出的术语清单。定义必须说明本书内对象边界，不解释外部标准完整知识。

索引词宏要求：

* 只给核心术语第一次或关键定义位置添加。
* 不在每次出现时重复添加。
* 不让索引宏打断规范句子。

Reviewer 重点：

* 术语定义是否对象化、无教程化膨胀。
* 是否没有把 RDF/SPARQL/Neo4j 外部标准写成百科。
* 索引词是否克制。

### Batch 06：标题元数据与角色词表

目标：为关键 heading 添加受控 role 和少量 named attributes，使 RDF heading projection 可以查询章节对象类型和层位。

允许修改：

* `docs/books/06-gtp-core/book.adoc`
* `docs/books/06-gtp-core/chapters/*.adoc`
* `docs/books/06-gtp-core/backmatter/*.adoc`

允许 role：

* `.concept`
* `.contract`
* `.surface`
* `.grammar`
* `.semantics`
* `.adapter`
* `.api`
* `.diagnostic`
* `.verification`
* `.example`
* `.vocabulary`
* `.boundary`

允许 named attributes：

* `kind`
* `status`
* `layer`
* `owner`

要求：

* 只给章级 heading、关键规则小节、术语表、谓词表、错误码分组、示例小节、后置边界材料加元数据。
* 不给全部 214 个 heading 机械铺满。
* `status=active` 只用于当前规范有效对象。
* `layer` 只能使用 `core`、`adapter`、`sdk`、`verification`、`publishing`、`adjacent`、`book`。

Reviewer 重点：

* 元数据是否能回答明确查询。
* 是否没有字段泛滥。
* RDF 中 `aat:role` 与 `aat:layer` 是否出现，且值受控。

### Batch 07：规范文本审计

目标：按 semantic writing discipline 审计新增文本和高风险旧文本，修复过程词、帮助页口吻、术语漂移和例子压过规则的问题。

允许修改范围由 builder 先提出候选清单，reviewer 必须检查是否过宽。默认优先审计：

* `backmatter/relation-vocabulary.adoc`
* `backmatter/glossary.adoc`
* `backmatter/index.adoc`
* `chapters/03-design-discipline.adoc`
* `chapters/19-projection-request.adoc`
* `chapters/20-adapter-contract.adoc`
* `chapters/29-verification.adoc`
* `chapters/30-end-to-end-examples.adoc`

要求：

* 不做大规模风格重写。
* 只改会影响对象边界、术语稳定、规则/例子关系的句子。
* 保留 GTP Core 已有规范语义。

Reviewer 重点：

* 每处改动是否有明确必要性。
* 是否引入新语义。
* 是否删除了必要前提。

### Batch 08：最终审计与收口

目标：运行完整审计，修复残余结构问题，形成最终收口提交。

允许修改：

* 仅限修复审计发现的锚点、xref、索引、词表、元数据、文档结构问题。

必须完成：

* `pnpm run test`
* `pnpm run build:adoc`
* `pnpm run build:books`
* RDF 投影
* 源码级 anchor/xref 审计
* `rel=` 受控词表审计
* glossary 术语覆盖审计
* heading role/layer 值审计
* `git status --short`
* `git log --oneline` 输出最终提交序列

最终可接受状态：

* 本地 xref missing target 为 0。
* 显式 anchor duplicate 为 0。
* 所有 `rel=` 值属于 relation vocabulary。
* RDF unbound xref edge 为 0。
* 普通 references 仍存在，且未被强关系完全替代。
* glossary、relation vocabulary、index、bibliography 均以正确 backmatter 角色进入书稿。
* 章节文件编号与 `book.adoc` include 顺序一致。
* 工作树无未提交的本轮实现文件；若 `docs/plans/` 仍有变化，必须明确提交或说明保留原因。

Reviewer 重点：

* 对全套提交链做最终一致性审核。
* 检查是否存在某批遗漏或越界。
* 给出是否可以通知用户“全套任务完成”的建议。
