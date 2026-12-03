# ChatVault 2.0.0 构建与部署交接

日期：2026 年 12 月 3 日。当前交付是本地候选版。本轮未推送远端、未修改 Git 远端、未发布网页，也未上传 Chrome Web Store 或接通收款。

## 交付形式

| 文件或目录 | 用途 |
| --- | --- |
| `dist/chatvault-extension-v2.0.0.zip` | Chrome MV3 扩展候选包 |
| `dist/chatvault-workbench-offline.html` | 单文件工作台；保留文件即可离线重新打开 |
| `dist/chatvault-workbench-static-v2.0.0.zip` | 同源静态站点包，入口为包内 `index.html` |
| `dist/SHA256SUMS` | 上述交付文件的指纹，交接时一起传递 |
| `docs/index.html`、`docs/benchmark.html`、`docs/privacy.html` | 工作台、公式基准与隐私说明源码页面 |
| `docs/launch-kit/`、`store-assets/` | 发布文案与视觉素材，不代表已经发布 |

程序文件由同一套源码构建。不要从仓库中随手选几个脚本重新拼包，也不要把整个仓库压缩后交给静态托管方。

## 准备环境与一键复跑

本轮使用 Node.js 24。Python 只用于维护者的文档结构验收，最终扩展和网页不需要 Python。先在项目根目录安装锁定依赖和隔离的 Python 依赖：

```bash
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install lxml PyYAML
```

浏览器检查使用本机 Chromium。已有 Playwright Chromium 时，`scripts/browser.cjs` 会尝试找到它；否则由维护者安装：

```bash
npx playwright install chromium
```

也可通过 `CHATVAULT_CHROMIUM_EXECUTABLE` 指向已经安装的兼容 Chromium。完成环境准备后，在同一根目录运行：

```bash
npm run verify
```

这是完整验收入口。安装依赖与其中的 `npm audit --omit=dev` 需要访问包源或漏洞审计服务，不会提交对话原稿；产品转换与导出仍在本机完成。Pro 浏览器下载验证需要与本版内置公钥匹配的发卡私钥；缺少私钥时不能声称完成了该项全链路验证。免费转换与公开验签算法的独立检查不需要生产发卡私钥，具体命令见 [验收交接](ACCEPTANCE.md)。

只需重新生成本地产物时：

```bash
npm run build
```

构建完成不代表测试通过。发布应使用本次验收通过的成品及对应指纹，避免在验收后又改源码或重新生成不同产物。

## Chrome 扩展

1. 将候选 ZIP 解压到独立目录。
2. 在 Chrome 扩展管理页开启开发者模式，选择“加载已解压的扩展程序”，指向该目录。
3. 打开一段可识别的对话，检查平台、消息数、首末片段和完整度，再下载 Word / Markdown / JSON。
4. 最终上传应通过原商店条目的维护者账号操作。现有商店 ID 为 `mdgkbcdpldbldplncmkdfhbmbhecoocl`；开发模式目录的扩展 ID 可能不同。不要以商店条目存在代替 v2 审核和发布回执。

默认内容脚本仅匹配 DeepSeek。其他已声明站点按用户点击及浏览器按需权限处理；不得扩大成所有网站权限。保持 `script-src 'self'`、`connect-src 'none'` 与 `object-src 'none'`。

## GitHub Pages 或其他同源静态托管

发布者可使用静态 ZIP 中的文件作为站点根目录，也可在确认只发布所需公开文件后选择仓库的 `/docs` 作为源目录。入口、脚本、字体和样式的相对路径必须一起保留。

GitHub Pages 支持选择分支的根目录或 `/docs` 目录作为发布源，也支持自定义工作流发布静态产物。具体操作以 [GitHub 官方发布源文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) 为准。本轮没有创建或执行发布工作流。

托管要求：

- 所有运行依赖保持同源，不替换成 CDN，不插入统计或聊天组件。
- 页面内的安全策略应保留；如托管方增加响应头策略，只能配置兼容的约束，不能放开转换过程的网络访问。
- 保留 `benchmark.html`、`privacy.html` 和 `chatvault-workbench-offline.html`，检查三处导航与离线版下载。
- 首次打开站点会请求站点静态文件；转换过程中不请求模型服务。完整单文件版不需要同目录的其他文件。
- 发布后用实际公开网址复验加载、选择样例、标准 Word 下载与离线版保存，记录部署版本和回执。未做这一步，不把本地浏览器通过写成线上通过。

## WeaveFox 与支付宝 Vibe Pay

本版交付的是可托管的静态工作台与未配置的接入槽位：`src/integrations/vibe_pay.mjs`。当前没有支付 SDK、商户身份、订单接口或已接通的支付按钮，也没有支付成功即本地解锁的替代路径。

后续接入须以商户实际签约主体、可用权限和平台正式接口文档为依据。确认 WeaveFox 当前对静态文件、下载、安全策略和商户收款的支持范围后，再配置真实集成。本交接不编造 endpoint、回调参数或结算能力。

离线排版和收款流程保持分开：支付服务处理订单；可信发卡端核验真实付款状态后签发激活码；用户在工作台或扩展中本地验签。浏览器回调、URL 参数和本地布尔值不能直接授予 Pro。发卡私钥及支付凭据不能进入静态页面或扩展。

## 激活码与密钥交接

本版仅包含 `src/license/public-key.json` 的公钥。当前发卡私钥存于忽略目录 `.local/cdk-private.pem`，由 `scripts/issue_cdk.mjs` 读取；不要打印、提交、上传或放进任何交付 ZIP。

发行已有激活码后，不能因为换电脑或私钥不在当前目录就重新初始化密钥。应从维护者受控备份恢复原私钥，或通过 `CHATVAULT_CDK_PRIVATE_KEY_FILE` 指向匹配的私钥文件。更换公钥会影响旧激活码，需要单独制定迁移方案。

有对应私钥的维护者可签发一张新卡，输出文件必须留在 `.local` 中：

```bash
node scripts/issue_cdk.mjs --issue --out .local/order-001.txt
```

如需到期时间，使用脚本现有的 `--expires` 参数。命令不会回显卡密；通过受控渠道交付给实际购买者。本版网页与扩展分别保存激活码，不同步原稿。

完整 Pro 复验同样使用真实签名路径，没有测试解锁按钮。没有私钥的评审者可以核验免费导出、无效/篡改卡码拒绝和公钥验签代码；有效卡验证可由维护者另行提供合法测试卡，不在公开文档中附带卡密。

## 2000 题独立批处理

生成题库请求不需要 API 密钥，也不会访问网络：

```bash
node scripts/openai_batch_formula_bench.mjs --generate-batch-jsonl .local/formula-batch.jsonl
```

维护者显式提交才会访问 OpenAI。密钥由环境注入；脚本要求确认计费、填写当前 Batch 单价与不超过 500 美元的预算上限，并保留提交状态，避免结果不明时盲目重提。本轮没有提交，也没有激活、充值或消耗所谓“500 美元额度”。

OpenAI 官方说明 Batch 相对同步调用有 50% 价格折扣，并使用异步完成窗口；模型支持与实际价格以提交时的 [官方 Batch 文档](https://developers.openai.com/api/docs/guides/batch) 为准。这里的 500 美元是可接受的预算上限，不是已消费金额或账户余额证明。

取得输出回执后可离线导入：

```bash
node scripts/openai_batch_formula_bench.mjs --ingest-batch-output .local/batch-output.jsonl
```

导入器按唯一编号对齐请求，分别记录缺失、错误、截断、拒绝、原文降级和可编辑成功；逐份生成文件并执行官方结构校验，随后更新基准页。重新构建静态包后才会把新数据带入交付产物。

## 回退与历史文件

本轮保留原有 v1.2.1 历史包及未跟踪的小红书材料，不把它们混入 v2 发行包，也不顺手提交。静态站点回退应恢复上一份完整静态包；本地扩展可改载上一份已验证目录。Chrome 商店回退需要按实际商店版本规则处理，不能据本地文件断言线上已回退。
