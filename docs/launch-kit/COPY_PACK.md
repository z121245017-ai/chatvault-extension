# ChatVault 2.0.0 首发文案包

编辑日期：2026 年 12 月 3 日。以下均为**候选版发布草稿，尚未外发**。商店送审状态、公开网址和购买渠道须以发布时实际回执为准；本包不代表 v2 已上架。

## 发布时统一口径

- 免费功能：不限次数导出清雅标准版 Word、Markdown 和 JSON；标准版包含可编辑公式、表格和代码块，不登录、无水印。
- 扩展读取范围：DeepSeek 保留滚动完整度校验；ChatGPT、Kimi、豆包、腾讯元宝、通义千问、Claude 和 Gemini 按需读取当前页面，未核实的历史不标完整。
- 工作台：粘贴内容后在本机排版。在线版首次打开需要加载本站文件；保存完整离线版后可断网打开。窄屏检查不等于所有手机浏览器已完成实机验收。
- Pro：四套版式、清理客套话和引用角标、本地绘制流程图、选择部分对话合并导出。四套版式可以先试排，下载 Pro 成品需要有效激活码。一次买断，下单取得激活码后可在本机离线激活。
- 实测：120 个本地案例通过，分别包含 111 个可编辑公式案例、3 个异常保留原文案例、6 个金额或代码原样保留案例。111 个案例中共有 112 处原生公式。2000 题扩展题库仅生成请求计划，未调用 API，不写成“2000 题全部通过”。
- 应用兼容性：当前已检查生成文件的结构，Word / WPS 的打开、编辑和另存回执尚未齐备。论文和公文版式是排版起点，交稿前仍须核对院校、单位的具体模板与字体。

配图中的产品画面来自浏览器界面或纸面预览；不要标成 Microsoft Word / WPS 窗口实拍。公开网址确认可访问后再加到各平台正文末尾，当前不放占位链接。

## V2EX · 分享创造

**标题：** 做了个把 AI 回复整理成可编辑 Word 的工具，标准版不限次数

**正文：**

把 AI 回复复制进文档时，公式经常变成一串反斜杠。即使显示没乱，交给同事后，如果公式是一张图片，改一个下标也得重做。

我正在做 ChatVault 2.0 候选版，想把这一步处理顺：粘贴回复，看一眼排版，再下载可继续编辑的 Word。标准版免费，不限制导出次数，不用登录，也没有水印。Markdown 和 JSON 仍然保留。

这次有两个入口。Chrome 扩展可以直接读取对话；网页工作台适合不方便装扩展的电脑，也做了窄屏布局。工作台加载完成后，排版在当前设备上完成。把完整离线版存下来，断网也能打开。

我比较在意的是“到底存下了多少”。DeepSeek 长对话仍会从顶部逐屏核对到末尾，只有连续对得上才显示完整。中途有缺口，就把已读范围和原因写进文件。ChatGPT、Kimi、豆包、腾讯元宝、通义千问、Claude 和 Gemini 先支持当前页面已加载的范围，不把尚未核实的历史一起算进去。

公式也按同样的原则处理：能转换的保留为可编辑公式；遇到无法可靠处理的写法，保留原文并提示。金额里的 `$100`、`$50-$80`，以及代码示例里的美元符号，都单独做了反例。

本地套件目前是 120 个案例，111 个包含可编辑公式，3 个检查异常公式保留，6 个检查金额和代码原样保留。这 120 份实际文件都完成了结构检查。Word 和 WPS 各版本的打开、编辑体验还在补验，暂不承诺所有环境一致。

标准版包含公式、表格和代码，不会导两次就收钱。Pro 增加学位论文、职场汇报、规范公文、理工讲义四种版式，以及去客套话、流程图和选取对话等工具。可以先试排，买断后粘贴离线激活码，本机永久生效。

如果你也经常把 AI 回复整理给同事或导师，欢迎用不含私人信息的最小样例交流：哪一种公式或表格最容易在复制后出问题？

## 少数派 Matrix / 知乎 · 实测长文

**少数派标题：** 从 AI 回复到一份能继续修改的 Word，我检查了哪些细节

**知乎标题：** DeepSeek 的公式复制到 Word 就乱码，怎样保留成可编辑公式？

**正文：**

一段回复在聊天窗口里看起来整齐，并不意味着复制进 Word 后还能继续修改。分式可能变成反斜杠文字，表格可能失去层级，代码里的空行也可能不见。更容易忽略的是，长对话只复制了眼前这一屏，文件却看起来像完整记录。

我在 ChatVault 2.0 候选版里做了一个原稿与纸面并排的工作台。左边保留原始回复，右边显示排版结果。点击或用键盘选中右侧公式，可以回到左侧对应的位置核对。下载的是 Word 文档，公式按可编辑公式保存，避免把整页变成图片。

### 先看三个输入

第一组是多元微积分。偏导、嵌套分式、分段函数和多行推导放在一起，比较容易暴露符号识别和层级问题。第二组是量子力学，包含复数矩阵与中英混排表格。第三组是职场分析，里面故意保留了客套开头、引用角标、金额和流程图，检查清理时会不会顺手删掉真正需要的内容。

这些是本地构造的排版样例，不是从用户的私人对话里抽取的材料。它们可以直接在工作台里打开，也可以改完再下载。

### 我更关心哪些反例

`$100` 是金额。`$50-$80` 是价格范围。代码中的 `$x^2$` 可能只是程序字符串。它们不能因为带美元符号就全部变成公式。

还有一个细节：同一段对话里两次出现“继续”，通常代表两个不同位置。导出工具不应该因为文字相同就把其中一次删掉。DeepSeek 的滚动校验继续按顺序核对消息，发现无法确认的缺口就停下来，并在文件里写明范围。

畸形公式也不能静默变成一个看起来正确的式子。比如分式少了一个括号，ChatVault 会保留原文，并告诉你这一处需要检查。导出仍能完成，但这不计为可编辑公式转换成功。

### 120 个案例的结果

这轮本地检查生成了 120 份真实 Word 文件，并逐份检查正文、公式内容和文件结构。

| 类型 | 案例数 | 结果含义 |
| --- | ---: | --- |
| 含可编辑公式 | 111 | 共 112 处原生公式，包含分式、矩阵、积分和常见化学式 |
| 异常公式保留 | 3 | 原文与提示保留，不算转换成功 |
| 金额与代码反例 | 6 | 内容维持文字或代码，不误认成公式 |

这组数字说明的是本地套件的结果，不是对所有公式、所有编辑器的保证。另有 2000 题扩展计划，但还没有调用模型服务生成并验收，不能拿计划题数当通过数。基准页列出本地样例，可以选一题改改原文，再下载试转。

目前 Word / WPS 的实际打开、编辑和另存验证还未全部完成。文件结构检查能提前发现一批坏文件问题，但不能代替对应软件版本的实际操作。字体是否安装、编辑器的数学排版和最终分页，也都可能影响显示。

### 不装扩展也能整理

扩展适合直接归档对话；网页适合手机、临时电脑和不能安装扩展的环境。网页只包含你粘贴进来的内容，界面会明确写出这个范围，不会自动把它当成整段对话。

在线版第一次打开会加载本站文件。之后的公式转换和文档生成都在设备上进行；保存完整离线版后，可以断网重新打开。原稿不上传，也不会在关闭页面后替你保存在浏览器里，所以需要保留的内容应先下载。

### 免费版与四套版式

免费清雅标准版已经包含可编辑公式、规范表格和代码块，不限导出次数，没有登录墙或水印。Markdown 和 JSON 也不限次数。

Pro 把排版选择分成四种用途：学位论文强调中文正文、英文数字字体和公式编号；职场汇报使用清楚的层级与数据表；规范公文提供仿宋正文和固定行距；理工讲义加入题目、解析与演算留白。它们用于减少重复调格式，仍需要按学校或单位的实际要求核对。

去客套话和角标的开关会展示被移除的内容，原始输入仍保留。流程图在本机绘制后放进 Word；公式则继续保留为公式。两者用途不同，不能把流程图图片算进“可编辑公式”的数量。

清雅标准版免费不限次。Pro 一次买断，下单后凭离线激活码在本机启用。完整发布前，我会把浏览器、实际下载文件和跨编辑器检查分别记录，避免用一张好看的预览图代替文件验收。

如果你正要整理一份正式材料，可以先拿其中最复杂的一页试转：核对首尾内容，改一个分母或下标，保存后重新打开，再决定是否把整篇交给它处理。

## 阮一峰《科技爱好者周刊》投稿

以下条目不超过 80 个字符，标题已合并在条目内。确认公开候选版链接后，作为单独链接附在条目之外。

<!-- WEEKLY_ENTRY_START -->
ChatVault 2.0 候选版：AI 回复转可编辑 Word，公式不是截图。免费不限次、无水印；网页可保存后断网使用。120 题本地验收已过。
<!-- WEEKLY_ENTRY_END -->

## Reddit · r/DeepSeek

**Title:** I’m testing a local DeepSeek-to-Word exporter that keeps equations editable

**Body:**

I’ve been working on ChatVault 2.0, currently a release candidate. It exports AI conversations to Word, Markdown, and JSON. The standard Word layout is free without an export quota, account, or watermark, including editable equations, tables, and code blocks.

For long DeepSeek conversations, the extension checks overlapping messages while scrolling from top to bottom. It reports a partial result when continuity cannot be established. Repeated messages are kept in their original positions. The downloaded document records an incomplete capture.

There is also a paste-in browser workbench. Formatting runs on the device, and a saved standalone copy works offline. It does not upload the conversation.

The local suite contains 120 cases: 111 with editable equations, 3 malformed-input fallbacks, and 6 money/code preservation cases. All generated files passed the structural checks. Actual Word/WPS editing checks are still being completed, so this is not a claim of universal compatibility.

I’d appreciate small, non-private examples of formulas or conversation structures that fail in your current export workflow. Pro is a one-time purchase activated locally with a signed offline code.

## Reddit · r/LaTeX

**Title:** A local LaTeX-to-editable-Word workflow: looking for difficult equation examples

**Body:**

I’m testing the ChatVault 2.0 release candidate for people who need to hand an editable Word document to a colleague. It takes math embedded in AI-generated Markdown and creates native Word equations locally in the browser.

Current examples include nested fractions, limits and integrals, aligned derivations, piecewise functions, matrices up to a hand-written 10×10 case, vector accents, and common chemistry notation. Currency and fenced-code examples are tested separately. Unsupported or malformed input is retained as source with a visible warning, rather than included in the editable-success count.

The 120-case local suite produced 112 editable equations across 111 cases, plus 3 expected fallbacks and 6 literal-text cases. Each file was checked for structure. Those checks do not establish visual fidelity across every Word or WPS version; application-level editing verification remains incomplete.

The standard layout has no export quota or watermark. The saved workbench can run offline. A separate 2,000-request expansion plan exists, but no results from that plan are being claimed.

Small synthetic examples involving tricky alignment, delimiters, or chemistry notation would be particularly useful. I can include the source, expected behavior, and resulting file in a reproducible case.

## X · 英文短帖

<!-- X_POST_START -->
Testing ChatVault 2.0: turn AI replies into editable Word equations, locally. Free standard exports, no quota or watermark. A saved browser workbench runs offline. 120 local cases checked; Word/WPS editing verification is still in progress.
<!-- X_POST_END -->

## 发出前的最后替换

1. 先核对 [验收交接](ACCEPTANCE.md) 与 `verification/` 最新回执；如最终检查仍有失败，保留候选版措辞。
2. 仅加入实际可访问的候选版页面或发行链接。商店 ID 是已有项目标识，不能据此推定商店已更新为 v2。
3. 使用本次生成的产品截图；公式预览、真实下载文件和编辑器窗口分别标清。
4. 未完成的 Word / WPS 操作、真人缩略图盲测和未运行的 2000 题，不改成“已通过”。


## 小红书 · 四图笔记

配图顺序：01-formula → 02-check → 03-templates → 04-offline。以下标题、正文和标签作为同一篇图文发布草稿。

<!-- XHS_COPY_START -->
**标题：** AI 公式别再粘成乱码，交稿前查这几步

**正文：**

整理 AI 回复时，最怕公式看着对，粘进文档却只剩反斜杠。最近用 ChatVault 候选版整理学习笔记，给自己留了这份检查清单。

图 1｜先把同一个公式对上。上面是原始写法，下面是实际纸面预览。蓝框用来核对原稿；要继续改公式，需要导出 Word 后在编辑器里操作，预览本身不是公式编辑器。

图 2｜别只看文件能不能生成。先核对首尾内容，再改一个分母或下标，保存后重新打开。金额、矩阵行数和表格单位也逐项检查；遇到转换不了的公式，保留原文继续核对。

图 3｜内容相同，用途可以不同。论文用宋体正文，汇报突出蓝色标题，公文采用仿宋与宽页边距，讲义把题目和解析分开，并留出演算位置。四套 Pro 版式可以先试排；院校和单位的具体格式仍要自己核对。

图 4｜离线要先保存完整工作台。之后粘贴、排版和生成文档都在本机完成，正文不上传。关闭页面前记得保存需要留存的内容，书签不能代替离线文件。

免费标准版包含公式、表格和正文，不限导出次数、不用登录、没有水印。当前仍是候选版，不同版本的 Word / WPS 打开、编辑和保存体验还在补验，不承诺所有环境一致。

**标签：** #学习笔记 #论文排版 #公式编辑 #文档整理 #交稿检查 #效率工具
<!-- XHS_COPY_END -->
