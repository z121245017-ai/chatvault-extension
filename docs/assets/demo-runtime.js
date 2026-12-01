(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ChatVaultText = factory();
})(globalThis, function () {
  "use strict";

  const fencePrefix = /^[ \t]*(?:>[ \t]*|(?:[-+*]|\d{1,9}[.)])[ \t]+)*$/;

  function endOfFence(text, from, run, prefix) {
    const delimiter = run[0] + "{" + run.length + ",}[ \\t]*";
    if (!prefix.trim()) {
      const close = new RegExp("^[ \\t]*" + delimiter + "$", "gm");
      close.lastIndex = from;
      return close.exec(text) ? close.lastIndex : text.length;
    }
    // The list marker becomes indentation on continuation lines; quote markers remain.
    const continuation = prefix.split(">").map(part =>
      part.trim() ? "[ \\t]{" + part.length + ",}" : "[ \\t]*"
    ).join(">");
    const scope = new RegExp("^" + continuation);
    const close = new RegExp("^" + continuation + delimiter + "$");
    for (let start = from; start < text.length;) {
      const newline = text.indexOf("\n", start);
      const end = newline < 0 ? text.length : newline;
      const line = text.slice(start, end);
      if (close.test(line)) return end;
      if (!scope.test(line) && /[^ \t>]/.test(line)) return start;
      start = end + 1;
    }
    return text.length;
  }

  // Only prose may be normalized or interpreted as a legacy reasoning marker.
  function codeRanges(text) {
    const ranges = [];
    const tokens = /`+|~{3,}/g;
    let hit;
    while ((hit = tokens.exec(text))) {
      const run = hit[0];
      const start = hit.index;
      const lineStart = text.lastIndexOf("\n", start - 1) + 1;
      const prefix = text.slice(lineStart, start);
      const endOfLine = text.indexOf("\n", tokens.lastIndex);
      const line = text.slice(tokens.lastIndex, endOfLine < 0 ? text.length : endOfLine);
      const block = run.length >= 3 && fencePrefix.test(prefix) &&
        (run[0] === "~" || !line.includes("`"));
      let end;
      if (block) {
        end = endOfFence(text, endOfLine < 0 ? text.length : endOfLine + 1, run, prefix);
      } else if (run[0] === "`") {
        const close = new RegExp("(?<!`)`{" + run.length + "}(?!`)", "g");
        close.lastIndex = tokens.lastIndex;
        const match = close.exec(text);
        if (!match || /\n[ \t]*\n/.test(text.slice(tokens.lastIndex, match.index))) continue;
        end = close.lastIndex;
      } else continue;
      ranges.push([start, end]);
      tokens.lastIndex = end;
    }
    return ranges;
  }

  function normalizeMarkdown(value) {
    const text = String(value || "").replace(/\r\n?/g, "\n");
    let out = "", from = 0;
    for (const [start, end] of codeRanges(text)) {
      out += text.slice(from, start).replace(/\n{3,}/g, "\n\n") + text.slice(start, end);
      from = end;
    }
    return (out + text.slice(from).replace(/\n{3,}/g, "\n\n")).replace(/^\n+|\n+$/g, "");
  }

  function splitLiteralThinkTags(value, reasoning, onUnclosed) {
    const text = String(value || "");
    if (!/<think>/i.test(text)) return text;
    const ranges = codeRanges(text);
    let range = 0, open = null, from = 0, out = "";
    for (const tag of text.matchAll(/<\/?think>/gi)) {
      while (range < ranges.length && ranges[range][1] <= tag.index) range++;
      if (range < ranges.length && ranges[range][0] <= tag.index) continue;
      if (tag[0][1] !== "/") {
        const line = text.slice(text.lastIndexOf("\n", tag.index - 1) + 1, tag.index);
        if (!line.trim() && open === null) open = tag.index;
      } else if (open !== null) {
        const thought = text.slice(open + 7, tag.index).trim();
        if (thought && reasoning) reasoning.push(thought);
        out += text.slice(from, open);
        from = tag.index + tag[0].length;
        open = null;
      }
    }
    // Older replies can end mid-thought. Only treat an unfinished leading block or
    // a marker on its own line as reasoning, so prose discussing the tag survives.
    if (open !== null && (!text.slice(0, open).trim() || /^<think>[ \t]*(?:\n|$)/i.test(text.slice(open)))) {
      const thought = text.slice(open + 7).trim();
      if (thought && reasoning) reasoning.push(thought);
      if (onUnclosed) onUnclosed();
      return (out + text.slice(from, open)).replace(/^\n+|\n+$/g, "");
    }
    return (out + text.slice(from)).replace(/^\n+|\n+$/g, "");
  }

  return { normalizeMarkdown, splitLiteralThinkTags };
});
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("../formatter/markdown_text.js"));
  } else {
    root.ChatVaultExtractor = factory(root.ChatVaultText);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (textTools) {
  "use strict";

  const { normalizeMarkdown, splitLiteralThinkTags } = textTools;

  const PLATFORM_LABELS = {
    chatgpt: "ChatGPT",
    deepseek: "DeepSeek",
    claude: "Claude",
    gemini: "Gemini",
    perplexity: "Perplexity",
    generic: "AI Chat"
  };

  const IGNORE_LANG_WORDS = new Set([
    "copy",
    "copied",
    "copy code",
    "code",
    "复制",
    "已复制",
    "复制代码",
    "run",
    "edit",
    "download",
    "wrap"
  ]);

  function getAttr(el, name) {
    if (!el || typeof el.getAttribute !== "function") return "";
    return String(el.getAttribute(name) || "");
  }

  function getClassName(el) {
    if (!el) return "";
    if (typeof el.className === "string") return el.className;
    if (el.className && typeof el.className.baseVal === "string") return el.className.baseVal;
    return getAttr(el, "class");
  }

  function hasClass(el, token) {
    if (!el) return false;
    if (el.classList && typeof el.classList.contains === "function") {
      return el.classList.contains(token);
    }
    return getClassName(el).split(/\s+/).includes(token);
  }

  function getTagName(el) {
    return el && el.tagName ? String(el.tagName).toLowerCase() : "";
  }

  function isElement(node) {
    return Boolean(node && node.nodeType === 1);
  }

  function isTextNode(node) {
    return Boolean(node && node.nodeType === 3);
  }

  function safeQueryAll(rootEl, selector) {
    if (!rootEl || typeof rootEl.querySelectorAll !== "function") return [];
    try {
      return Array.from(rootEl.querySelectorAll(selector));
    } catch (_err) {
      return [];
    }
  }

  function safeQuery(rootEl, selector) {
    if (!rootEl || typeof rootEl.querySelector !== "function") return null;
    try {
      return rootEl.querySelector(selector);
    } catch (_err) {
      return null;
    }
  }

  function detectPlatform(urlOrHost, doc) {
    try {
      const url = new URL(urlOrHost || doc?.location?.href);
      return url.origin === "https://chat.deepseek.com" ? "deepseek" : "generic";
    } catch (_) {
      return "generic";
    }
  }

  function cleanTitle(rawTitle, platform) {
    let title = String(rawTitle || "").replace(/\s+/g, " ").trim();
    const suffixes = [
      /\s*[-|–—]\s*ChatGPT$/i,
      /\s*[-|–—]\s*DeepSeek$/i,
      /\s*[-|–—]\s*Claude$/i,
      /\s*[-|–—]\s*Google Gemini$/i,
      /\s*[-|–—]\s*Gemini$/i,
      /\s*[-|–—]\s*Perplexity$/i
    ];
    for (const re of suffixes) {
      title = title.replace(re, "").trim();
    }
    if (!title || /^(?:DeepSeek(?:\s*[-|–—]\s*(?:探索未至之境|Into the Unknown))?|Shared Conversation|分享的对话|New chat)$/i.test(title)) {
      return `${PLATFORM_LABELS[platform] || "AI"} Conversation`;
    }
    return title;
  }

  function titleFromMessages(title, messages) {
    if (title !== "DeepSeek Conversation") return title;
    const first = messages.find(m => m.role === "user" && m.content.trim());
    return first ? Array.from(first.content.trim().split(/\r?\n/)[0]).slice(0, 50).join("") : title;
  }

  function isReasoningElement(el) {
    if (!isElement(el)) return false;
    const tag = getTagName(el);
    if (tag === "think") return true;

    const cls = getClassName(el).toLowerCase();
    const testId = getAttr(el, "data-testid").toLowerCase();
    const aria = getAttr(el, "aria-label").toLowerCase();
    const roleAttr = getAttr(el, "data-role").toLowerCase();

    if (
      cls.includes("ds-think") ||
      cls.includes("think-content") ||
      cls.includes("thinking-content") ||
      cls.includes("thought-process") ||
      cls.includes("reasoning-content") ||
      testId.includes("think") ||
      testId.includes("reasoning") ||
      testId.includes("thought") ||
      roleAttr === "reasoning" ||
      getAttr(el, "data-is-thinking") === "true"
    ) {
      return true;
    }

    if (tag === "details") {
      const summary = safeQuery(el, "summary");
      const summaryText = summary ? String(summary.textContent || "").trim() : "";
      if (/^(?:thought|thinking|reasoning|deep\s*thought|已深度思考|深度思考|思考过程)/i.test(summaryText)) {
        return true;
      }
    }

    if (aria && /(?:thinking|thought process|reasoning)/i.test(aria) && tag !== "button") {
      return true;
    }

    return false;
  }

  function isUiNoiseElement(el) {
    if (!isElement(el)) return false;
    const tag = getTagName(el);
    if (["script", "style", "noscript", "svg", "button"].includes(tag) || getAttr(el, "role") === "button") return true;
    const cls = getClassName(el).toLowerCase();
    const testId = getAttr(el, "data-testid").toLowerCase();
    if (
      cls.includes("copy-button") ||
      cls.includes("ds-markdown-code-copy-button") ||
      testId.includes("copy-turn") ||
      testId.includes("action-bar") ||
      getAttr(el, "aria-hidden") === "true" && !hasClass(el, "katex") && !hasClass(el, "katex-display")
    ) {
      return true;
    }
    return false;
  }

  function extractKatexTex(el) {
    const annotation = safeQuery(el, 'annotation[encoding="application/x-tex"]') || safeQuery(el, "annotation");
    if (annotation && annotation.textContent) {
      return String(annotation.textContent).trim();
    }
    const attrTex = getAttr(el, "data-tex") || getAttr(el, "data-latex") || getAttr(el, "data-math");
    if (attrTex) return attrTex.trim();
    return "";
  }

  function isMathElement(el) {
    if (!isElement(el)) return null;
    const tag = getTagName(el);
    if (hasClass(el, "katex-display")) {
      const tex = extractKatexTex(el);
      if (tex) return { tex, display: true };
    }
    if (hasClass(el, "katex")) {
      const tex = extractKatexTex(el);
      if (tex) {
        const display = Boolean(el.parentElement && hasClass(el.parentElement, "katex-display"));
        return { tex, display };
      }
    }
    if (tag === "mjx-container") {
      const tex = extractKatexTex(el) || getAttr(el, "aria-label");
      if (tex) return { tex: tex.trim(), display: getAttr(el, "display") === "true" };
    }
    if (tag === "script") {
      const type = getAttr(el, "type").toLowerCase();
      if (type.startsWith("math/tex")) {
        const tex = String(el.textContent || "").trim();
        if (tex) return { tex, display: type.includes("mode=display") };
      }
    }
    if (getAttr(el, "data-math") || getAttr(el, "data-tex")) {
      const tex = (getAttr(el, "data-math") || getAttr(el, "data-tex")).trim();
      if (tex) return { tex, display: getAttr(el, "data-display") === "true" };
    }
    return null;
  }

  function detectCodeLanguage(preEl, codeEl) {
    const candidates = [];
    for (const el of [codeEl, preEl]) {
      if (!el) continue;
      const label = getAttr(el, "data-language") || getAttr(el, "data-lang");
      if (/^[\w+#.-]{1,32}$/.test(label)) return label.toLowerCase();
      candidates.push(getClassName(el));
    }

    for (const raw of candidates) {
      if (!raw) continue;
      const clsMatch = String(raw).match(/(?:^|\s)(?:language|lang)-([a-zA-Z0-9_+#.-]+)/i);
      if (clsMatch) return clsMatch[1].toLowerCase();
    }

    // A Markdown answer can contain several different language banners and unlabeled blocks.
    const labels = safeQueryAll(preEl, ".code-lang, .code-header span, .md-code-block-banner span, .md-code-block-language, .ds-code-block-header span");
    const boundary = preEl?.closest?.(".ds-markdown, .ds-message, [data-role], [data-ds-role], main");
    for (let block = preEl; block && block !== boundary; block = block.parentElement) {
      const header = block.previousElementSibling;
      if (!header) continue;
      if (header.matches(".code-header, .md-code-block-banner, .ds-code-block-header, .md-code-block-language, .code-lang")) {
        labels.push(...safeQueryAll(header, ".code-lang, .md-code-block-language, span"), header);
      }
      break;
    }
    for (const label of labels) {
      const txt = String(label.textContent || "").trim().toLowerCase();
      if (/^[a-z0-9_+#.-]{1,20}$/.test(txt) && !IGNORE_LANG_WORDS.has(txt)) return txt;
    }
    return "";
  }

  function extractCodeText(preEl, codeEl) {
    if (codeEl) {
      return String(codeEl.textContent || "").replace(/\r\n/g, "\n");
    }
    // Collect text nodes excluding button controls
    const parts = [];
    function walk(n) {
      if (isTextNode(n)) {
        parts.push(n.nodeValue || "");
        return;
      }
      if (!isElement(n)) return;
      if (getTagName(n) === "button" || isUiNoiseElement(n)) return;
      for (const child of Array.from(n.childNodes || [])) {
        walk(child);
      }
    }
    walk(preEl);
    return parts.join("").replace(/\r\n/g, "\n");
  }

  function buildCodeFence(codeText, lang) {
    const cleaned = String(codeText || "");
    let maxRun = 2;
    const matches = cleaned.match(/`+/g);
    if (matches) {
      for (const m of matches) {
        if (m.length > maxRun) maxRun = m.length;
      }
    }
    const fence = "`".repeat(maxRun + 1);
    return `\n\n${fence}${lang || ""}\n${cleaned}${cleaned.endsWith("\n") ? "" : "\n"}${fence}\n\n`;
  }

  function serializeTable(tableEl, ctx) {
    const rows = safeQueryAll(tableEl, "tr").filter(tr => !tr.closest || tr.closest("table") === tableEl);
    if (!rows.length) return "";
    const matrix = rows.map((tr) => {
      const cells = Array.from(tr.children || []).filter(el => /^(th|td)$/.test(getTagName(el)));
      return cells.map((cell) =>
        serializeChildren(cell, ctx)
          .replace(/\s*\n+\s*/g, " ")
          .replace(/\|/g, "\\|")
          .trim()
      );
    }).filter((r) => r.length > 0);
    if (!matrix.length) return "";

    const colCount = Math.max(...matrix.map((r) => r.length));
    const padRow = (r) => {
      const out = r.slice();
      while (out.length < colCount) out.push("");
      return `| ${out.join(" | ")} |`;
    };
    const header = padRow(matrix[0]);
    const sep = `| ${Array(colCount).fill("---").join(" | ")} |`;
    const body = matrix.slice(1).map(padRow);
    return `\n\n${[header, sep, ...body].join("\n")}\n\n`;
  }

  function serializeList(listEl, ordered, ctx, depth) {
    const items = Array.from(listEl.children || []).filter(child => getTagName(child) === "li");
    const lines = [];
    const start = getAttr(listEl, "start");
    let index = /^-?\d+$/.test(start) ? Number(start) : 1;
    for (const li of items) {
      const explicit = getAttr(li, "value");
      if (ordered && /^-?\d+$/.test(explicit)) index = Number(explicit);
      const marker = ordered ? (index++) + ". " : "- ";
      const body = normalizeMarkdown(serializeChildren(li, ctx, depth));
      const [first, ...rest] = body.split("\n");
      lines.push(marker + first);
      const indent = " ".repeat(marker.length);
      for (const line of rest) lines.push(line ? indent + line : "");
    }
    return lines.length ? "\n\n" + lines.join("\n") + "\n\n" : "";
  }

  function serializeNode(node, ctx, depth) {
    if (!node) return "";
    if (isTextNode(node)) {
      const value = String(node.nodeValue || "");
      return !ctx.user && /^\s*\n\s*$/.test(value) ? "" : value;
    }
    if (!isElement(node)) return "";

    // Check reasoning node capture vs skip
    if (!ctx.insideReasoning && !ctx.user && isReasoningElement(node)) {
      const innerCtx = {
        ...ctx,
        insideReasoning: true
      };
      const tag = getTagName(node);
      let reasoningMd = "";
      if (tag === "details") {
        const parts = [];
        for (const child of Array.from(node.childNodes || [])) {
          if (getTagName(child) === "summary") continue;
          parts.push(serializeNode(child, innerCtx, depth));
        }
        reasoningMd = normalizeMarkdown(parts.join(""));
      } else {
        reasoningMd = normalizeMarkdown(serializeChildren(node, innerCtx, depth));
      }
      if (reasoningMd) {
        ctx.reasoningBlocks.push(reasoningMd);
      }
      ctx.formulaCount = innerCtx.formulaCount;
      ctx.codeBlockCount = innerCtx.codeBlockCount;
      return "";
    }

    const math = isMathElement(node);
    if (math) {
      ctx.formulaCount += 1;
      if (math.display) {
        return `\n\n$$\n${math.tex}\n$$\n\n`;
      }
      return `$${math.tex}$`;
    }

    const tag = getTagName(node);
    if (isUiNoiseElement(node) || hasClass(node, "code-header") || hasClass(node, "md-code-block-banner") ||
        hasClass(node, "ds-code-block-header") || hasClass(node, "md-code-block-language")) return "";

    if (tag === "pre") {
      const codeEl = safeQuery(node, "code");
      const lang = detectCodeLanguage(node, codeEl);
      const codeText = extractCodeText(node, codeEl);
      ctx.codeBlockCount += 1;
      return buildCodeFence(codeText, lang);
    }

    if (tag === "code") {
      const txt = String(node.textContent || "");
      if (txt.includes("\n")) {
        const lang = detectCodeLanguage(null, node);
        ctx.codeBlockCount += 1;
        return buildCodeFence(txt, lang);
      }
      const longest = (txt.match(/`+/g) || []).reduce((n, run) => Math.max(n, run.length), 0);
      const tick = "`".repeat(longest + 1);
      const pad = /^`|`$/.test(txt) || (/^ .* $/s.test(txt) && txt.trim()) ? " " : "";
      return tick + pad + txt + pad + tick;
    }

    if (tag === "br") return ctx.user ? "\n" : "  \n";
    if (tag === "hr") return "\n\n---\n\n";

    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag.slice(1));
      const inner = serializeChildren(node, ctx, depth).replace(/\s*\n+\s*/g, " ").trim();
      return inner ? `\n\n${"#".repeat(level)} ${inner}\n\n` : "";
    }

    if (tag === "p") {
      const inner = serializeChildren(node, ctx, depth).trim();
      return inner ? `\n\n${inner}\n\n` : "";
    }

    if (tag === "blockquote") {
      const inner = normalizeMarkdown(serializeChildren(node, ctx, depth));
      if (!inner) return "";
      const quoted = inner
        .split("\n")
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n");
      return `\n\n${quoted}\n\n`;
    }

    if (tag === "ul") return serializeList(node, false, ctx, depth || 0);
    if (tag === "ol") return serializeList(node, true, ctx, depth || 0);
    if (tag === "table") return serializeTable(node, ctx);

    if (tag === "strong" || tag === "b") {
      const inner = serializeChildren(node, ctx, depth).trim();
      return inner ? `**${inner}**` : "";
    }
    if (tag === "em" || tag === "i") {
      const inner = serializeChildren(node, ctx, depth).trim();
      return inner ? `*${inner}*` : "";
    }
    if (tag === "del" || tag === "s") {
      const inner = serializeChildren(node, ctx, depth).trim();
      return inner ? `~~${inner}~~` : "";
    }
    if (tag === "a") {
      const inner = serializeChildren(node, ctx, depth).trim();
      const raw = getAttr(node, "href").trim();
      if (!raw) return inner;
      let href;
      try {
        const url = new URL(raw, node.ownerDocument?.baseURI || "https://chat.deepseek.com/");
        if (!["http:", "https:", "mailto:"].includes(url.protocol)) return inner;
        href = url.href.replaceAll("(", "%28").replaceAll(")", "%29");
      } catch (_) { return inner; }
      return "[" + (inner || raw).replace(/([\[\]])/g, "\\$1") + "](" + href + ")";
    }
    if (tag === "img") {
      const alt = getAttr(node, "alt").trim();
      const src = getAttr(node, "src").trim();
      if (!src) return alt;
      return `![${alt}](${src})`;
    }

    if (tag === "details") {
      const parts = [];
      for (const child of Array.from(node.childNodes || [])) {
        if (ctx.insideReasoning && getTagName(child) === "summary") continue;
        parts.push(serializeNode(child, ctx, depth));
      }
      return parts.join("");
    }

    if (tag === "div" || tag === "section" || tag === "article" || tag === "li") {
      const inner = serializeChildren(node, ctx, depth);
      if (ctx.user && /^(div|p)$/.test(getTagName(node.nextElementSibling))) return inner + "\n";
      return inner;
    }

    return serializeChildren(node, ctx, depth);
  }

  function serializeChildren(el, ctx, depth) {
    let out = "";
    for (const child of Array.from(el.childNodes || [])) {
      out += serializeNode(child, ctx, depth);
    }
    return out;
  }

  function extractMessageFromElement(el, roleHint, reasons) {
    const ctx = {
      user: roleHint === "user",
      insideReasoning: false,
      reasoningBlocks: [],
      formulaCount: 0,
      codeBlockCount: 0
    };
    // Read the actual answer and reasoning bodies, excluding time labels, toolbars and unrelated controls.
    const parts = !ctx.user && !isReasoningElement(el) && !hasClass(el, "ds-markdown") ?
      outermost(safeQueryAll(el, ".ds-markdown, .ds-think-content, think, details").filter(visibleNode)) : [];
    const hasAnswer = parts.some(part => hasClass(part, "ds-markdown") && !isReasoningElement(part));
    const rawMd = hasAnswer ? parts.map(part => serializeNode(part, ctx, 0)).join("\n\n") : serializeNode(el, ctx, 0);
    const content = ctx.user ? rawMd.replace(/^\n+|\n+$/g, "") :
      normalizeMarkdown(splitLiteralThinkTags(rawMd, ctx.reasoningBlocks,
        () => reasons.add("回复的思考标记尚未闭合，可能在生成中或已中断")));
    const reasoning = ctx.reasoningBlocks.map((r) => normalizeMarkdown(r)).filter(Boolean).join("\n\n");
    return {
      role: roleHint || "assistant",
      content,
      reasoning,
      formulaCount: ctx.formulaCount,
      codeBlockCount: ctx.codeBlockCount
    };
  }

  const USER_BUBBLE = ".fbb737a4, .ds-user-message, .ds-user-message-content";
  const USER_ROW = "._9663006, .d29f3d7d, .ds-user-message";
  const TURN = ".ds-message, [data-ds-role], [data-role='user'], [data-role='assistant'], " + USER_ROW;
  const FRAGMENT = USER_BUBBLE + ", .ds-markdown, .ds-think-content, think";

  function visibleNode(el) {
    return !el.closest?.("aside, nav, [hidden], [aria-hidden='true'], template, [inert]");
  }

  function outermost(nodes) {
    const owned = new Set(nodes);
    return nodes.filter(el => {
      for (let parent = el.parentElement; parent; parent = parent.parentElement) {
        if (owned.has(parent)) return false;
      }
      return true;
    });
  }

  function extractDeepSeek(doc) {
    const scope = safeQuery(doc, ".ds-virtual-list-visible-items") || safeQuery(doc, "main") || doc;
    const roots = outermost(safeQueryAll(scope, TURN + ", " + FRAGMENT).filter(visibleNode));
    const messages = [];
    const reasons = new Set();
    let pendingThought = null;
    function finishThought() {
      if (pendingThought) messages.push(pendingThought);
      pendingThought = null;
    }
    for (const el of roots) {
      const roleElement = el.closest?.("[data-ds-role], [data-role='user'], [data-role='assistant']") ||
        safeQuery(el, "[data-ds-role], [data-role='user'], [data-role='assistant']");
      const explicit = getAttr(roleElement, "data-ds-role") || getAttr(roleElement, "data-role");
      const userBubble = safeQuery(el, USER_BUBBLE);
      const isUser = explicit === "user" || (!explicit && (userBubble || el.closest?.(USER_ROW + ", " + USER_BUBBLE)));
      const assistant = explicit === "assistant" || hasClass(el, "ds-markdown") || isReasoningElement(el) ||
        safeQuery(el, ".ds-markdown, .ds-think-content, think") || hasClass(el, "ds-assistant-message");
      if (!isUser && !assistant) {
        if (el.textContent?.trim()) reasons.add("有消息行无法判定角色，已保留其他能识别的消息");
        continue;
      }
      if (safeQuery(el, '[data-testid="file-attachment"], [data-attachment-id], .ds-file-card')) {
        reasons.add("消息含附件，本次只读取页面可见文字，附件文件需另存");
      }
      const msg = extractMessageFromElement(userBubble && isUser ? userBubble : el, isUser ? "user" : "assistant", reasons);
      const row = el.closest?.("[data-virtual-list-item-key], [data-message-id]");
      msg.rowKey = getAttr(row, "data-message-id") || getAttr(row, "data-virtual-list-item-key");
      msg.anchor = row || el;
      if (isReasoningElement(el) && !isUser) {
        if (pendingThought && pendingThought.rowKey !== msg.rowKey) finishThought();
        if (pendingThought) pendingThought.reasoning += "\n\n" + msg.reasoning;
        else pendingThought = msg;
        continue;
      }
      if (pendingThought && !isUser && (!pendingThought.rowKey || pendingThought.rowKey === msg.rowKey)) {
        msg.reasoning = [pendingThought.reasoning, msg.reasoning].filter(Boolean).join("\n\n");
        msg.formulaCount += pendingThought.formulaCount;
        msg.codeBlockCount += pendingThought.codeBlockCount;
        pendingThought = null;
      } else finishThought();
      if (msg.content || msg.reasoning) messages.push(msg);
      else reasons.add("有消息尚无可读取的文本，可能正在生成或只含附件");
    }
    finishThought();
    if (safeQuery(doc, '[data-is-streaming="true"], button[aria-label="停止生成"], button[aria-label="Stop generating"], [data-testid="stop-button"]')) {
      reasons.add("页面仍在生成回复，结束后可重新读取");
    }
    return { messages, reasons: [...reasons] };
  }

  const EXTRACTOR_VERSION = "1.2.1";
  const SUPPORTED_PLATFORMS = new Set(["deepseek"]);

  function isSupportedPlatform(platform) {
    return SUPPORTED_PLATFORMS.has(platform);
  }

  /**
   * Read the conversation currently present in the DOM.
   * Only DeepSeek is supported; every other page reports `unsupported` instead of guessing.
   * When nothing is found we return an explicit `not_found` status, never the whole page body.
   */
  function extractConversation(doc, options) {
    const opts = options || {};
    const url = opts.url || (doc && doc.location ? doc.location.href : "") || "";
    const platform = detectPlatform(url, doc);
    const title = cleanTitle(opts.title || (doc && doc.title ? doc.title : ""), platform);

    let messages = [];
    let status = "not_found";
    let reasons = [];
    if (!isSupportedPlatform(platform)) {
      status = "unsupported";
    } else {
      ({ messages, reasons } = extractDeepSeek(doc));
      status = messages.length ? (reasons.length ? "partial" : "current_range") : "not_found";
    }

    let reasoningCount = 0;
    let formulaCount = 0;
    let codeBlockCount = 0;
    const cleanMessages = messages.map((m, idx) => {
      if (m.reasoning) reasoningCount += 1;
      formulaCount += m.formulaCount || 0;
      codeBlockCount += m.codeBlockCount || 0;
      return Object.defineProperties({ index: idx + 1, role: m.role, content: m.content || "", reasoning: m.reasoning || "" }, {
        rowKey: { value: m.rowKey }, anchor: { value: m.anchor },
        formulaCount: { value: m.formulaCount }, codeBlockCount: { value: m.codeBlockCount }
      });
    });

    return {
      title: titleFromMessages(title, cleanMessages),
      platform,
      platformLabel: PLATFORM_LABELS[platform] || "AI Chat",
      url,
      exportedAt: opts.exportedAt || new Date().toISOString(),
      messages: cleanMessages,
      stats: {
        messageCount: cleanMessages.length,
        reasoningCount,
        formulaCount,
        codeBlockCount
      },
      completeness: {
        status,
        method: "single_snapshot",
        reasons: status === "current_range" ? ["只读取了页面当前已加载的消息，未做滚动校验"] : reasons,
        extractorVersion: EXTRACTOR_VERSION
      }
    };
  }

  // Full-content identity. Repeated identical messages stay distinct because stitching is positional.
  function messageKey(msg) {
    return JSON.stringify([msg.rowKey || "", msg.role, msg.content || "", msg.reasoning || ""]);
  }

  function stitchWindow(acc, win) {
    if (!win.length) return { ok: false, reason: "empty", merged: acc, added: 0, overlap: 0 };
    if (!acc.length) return { ok: true, merged: win.slice(), added: win.length, overlap: 0 };
    // The prefix table yields every suffix/prefix overlap in linear time.
    const keys = win.map(messageKey);
    const prefix = new Array(keys.length).fill(0);
    for (let i = 1; i < keys.length; i++) {
      let k = prefix[i - 1];
      while (k && keys[k] !== keys[i]) k = prefix[k - 1];
      prefix[i] = k + Number(keys[k] === keys[i]);
    }
    let overlap = 0;
    for (let i = Math.max(0, acc.length - win.length); i < acc.length; i++) {
      const k = messageKey(acc[i]);
      while (overlap && keys[overlap] !== k) overlap = prefix[overlap - 1];
      if (keys[overlap] === k) overlap++;
    }
    if (!overlap || prefix[overlap - 1]) {
      return { ok: false, reason: overlap ? "ambiguous" : "gap", merged: acc, added: 0, overlap };
    }
    return { ok: true, merged: acc.concat(win.slice(overlap)), added: win.length - overlap, overlap };
  }

  function sameSequence(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (messageKey(a[i]) !== messageKey(b[i])) return false;
    }
    return true;
  }

  function findScroller(doc) {
    const marker = safeQuery(doc, ".ds-virtual-list-visible-items") || safeQueryAll(doc, TURN + ", " + FRAGMENT).find(visibleNode);
    for (let el = marker; el; el = el.parentElement) {
      if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2 &&
          /^(auto|scroll|overlay)$/.test(doc.defaultView?.getComputedStyle(el).overflowY || "")) return el;
    }
    return doc.scrollingElement || doc.documentElement;
  }

  function sleep(ms) {
    return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
  }

  /**
   * Scroll from the very top to the bottom, stitching each rendered window onto the previous one.
   * Result carries an explicit completeness verdict:
   * - complete: top was stable, bottom reached, every window joined by a unique overlap
   * - partial: anything that prevents proving the above (reasons listed)
   * - not_found / unsupported: nothing trustworthy to export
   */
  async function scrollCollectMessages(doc, win, options) {
    const opts = options || {};
    const settleMs = typeof opts.settleMs === "number" ? opts.settleMs : 75;
    const maxSteps = typeof opts.maxSteps === "number" ? opts.maxSteps : 1200;
    const maxTopTries = typeof opts.maxTopTries === "number" ? opts.maxTopTries : 8;
    const read = typeof opts.extract === "function" ? opts.extract : (d) => extractConversation(d, opts);

    const first = read(doc);
    const startingPage = doc?.location?.href?.split("#")[0];
    const checkSource = () => {
      if (opts.signal?.aborted) throw new Error("本次读取已取消");
      if (startingPage && doc.location.href.split("#")[0] !== startingPage) throw new Error("对话页面已切换，请重新读取");
    };
    if (first.completeness.status === "unsupported") return first;
    const scroller = opts.scroller || findScroller(doc);
    const reasons = [];
    function note(reason) { if (!reasons.includes(reason)) reasons.push(reason); }
    function checkSnapshot(snap) {
      if (snap.completeness.status === "partial") snap.completeness.reasons.forEach(note);
    }
    checkSnapshot(first);
    if (!scroller || scroller.scrollHeight <= scroller.clientHeight + 2) {
      if (!first.messages.length) return first;
      await sleep(settleMs);
      checkSource();
      const last = read(doc);
      checkSnapshot(last);
      if (!sameSequence(first.messages, last.messages)) note("回复仍在变化，请等生成结束后重新读取");
      if (!last.messages.length) return last;
      return { ...last, completeness: { status: reasons.length ? "partial" : "complete", method: "single_snapshot",
        reasons, reachedTop: true, reachedBottom: true, windows: 1, extractorVersion: EXTRACTOR_VERSION } };
    }

    const originalTop = scroller.scrollTop || 0;
    let acc = [];
    let windows = 0;
    let reachedTop = false;
    let reachedBottom = false;
    let stoppedEarly = false;
    let prevWindow = null;
    let previousPosition = null;
    const stableRead = async () => {
      checkSource();
      let last = read(doc);
      for (let i = 0; i < 2; i += 1) {
        await sleep(settleMs > 0 ? Math.max(40, Math.floor(settleMs / 2)) : 0);
        checkSource();
        const again = read(doc);
        if (sameSequence(again.messages, last.messages)) return again;
        last = again;
      }
      note("同一屏的回复持续变化，未能核实稳定内容");
      return last;
    };

    try {
      // 1) Go to the top and wait until older history stops loading.
      let prevHeight = -1;
      for (let t = 0; t < maxTopTries; t += 1) {
        checkSource();
        scroller.scrollTop = 0;
        await sleep(settleMs);
        const h = scroller.scrollHeight || 0;
        if ((scroller.scrollTop || 0) <= 1 && h === prevHeight) {
          reachedTop = true;
          break;
        }
        prevHeight = h;
      }
      if (!reachedTop) reasons.push("顶部仍在加载更早的消息，无法确认已到对话开头");

      // 2) Walk down one viewport at a time.
      const viewport = scroller.clientHeight || 600;
      const regularStep = Math.max(1, Math.floor(viewport * 0.7));
      let steps = 0;
      while (steps < maxSteps) {
        const snap = await stableRead();
        checkSnapshot(snap);
        if (!snap.messages.length) {
          note("校验时出现没有消息的一屏，无法确认连续性");
          stoppedEarly = true;
          break;
        }
        windows += 1;
        // Identical consecutive windows carry no new information (e.g. the page renders everything).
        const anchor = snap.messages[0]?.anchor;
        const position = anchor?.getBoundingClientRect ? anchor.getBoundingClientRect().top + scroller.scrollTop : null;
        const unchanged = prevWindow && sameSequence(snap.messages, prevWindow);
        if (unchanged && !snap.messages[0].rowKey && position !== null && previousPosition !== null &&
            Math.abs(position - previousPosition) > 2) {
          note("不同位置出现整屏相同文字，无法唯一确定消息位置");
          stoppedEarly = true;
          break;
        }
        previousPosition = position;
        const res = unchanged
          ? { ok: true, merged: acc, added: 0, overlap: snap.messages.length }
          : stitchWindow(acc, snap.messages);
        prevWindow = snap.messages;
        if (!res.ok) {
          stoppedEarly = true;
          reasons.push(
            res.reason === "ambiguous"
              ? `第 ${acc.length} 条之后出现内容相同的相邻消息，无法唯一确定衔接位置，已停止拼接`
              : `第 ${acc.length} 条之后与下一屏没有可验证的重叠，可能存在缺口，已停止拼接`
          );
          break;
        }
        acc = res.merged;
        if (opts.onProgress && (windows === 1 || windows % 5 === 0)) opts.onProgress(acc.length);
        const top = scroller.scrollTop || 0;
        const atBottom = top + (scroller.clientHeight || 0) >= (scroller.scrollHeight || 0) - 2;
        if (atBottom) {
          await sleep(settleMs);
          checkSource();
          const end = read(doc);
          checkSnapshot(end);
          if (!sameSequence(snap.messages, end.messages)) note("末屏内容仍在变化，未能确认最后一条回复");
          if ((scroller.scrollTop || 0) + viewport >= scroller.scrollHeight - 2) {
            reachedBottom = true;
            break;
          }
        }
        // A keyed, overscanned window can advance farther while keeping its last row in view.
        const last = snap.messages[snap.messages.length - 1];
        const edge = last?.rowKey && last.anchor?.getBoundingClientRect && scroller.getBoundingClientRect ?
          last.anchor.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top - viewport * 0.6 : 0;
        scroller.scrollTop = top + Math.max(regularStep, Math.min(viewport * 5, edge));
        await sleep(settleMs);
        if ((scroller.scrollTop || 0) <= top) {
          // Could not move further although not at the bottom.
          reasons.push("页面无法继续向下滚动，未读到对话末尾");
          break;
        }
        steps += 1;
      }
      if (!reachedBottom && !stoppedEarly && steps >= maxSteps) {
        reasons.push(`滚动达到 ${maxSteps} 屏上限，未读到对话末尾`);
      }
    } finally {
      if (!startingPage || doc.location.href.split("#")[0] === startingPage) scroller.scrollTop = originalTop;
    }

    // Prefer the plain snapshot when the page renders everything at once and both reads agree.
    checkSource();
    let messages = acc.length ? acc : first.messages;
    let method = "scroll_stitch";
    if (sameSequence(acc, first.messages)) {
      messages = first.messages;
      method = "single_snapshot_verified";
    } else if (first.messages.length && reachedBottom && !stoppedEarly) {
      const firstKey = messageKey(first.messages[0]);
      const included = acc.some((msg, i) => messageKey(msg) === firstKey &&
        first.messages.every((original, k) => acc[i + k] && messageKey(acc[i + k]) === messageKey(original)));
      if (!included) note("初次读到的消息与滚动结果无法对齐，尚未确认完整");
    }

    if (!messages.length) {
      return {
        ...first,
        messages: [],
        stats: { ...first.stats, messageCount: 0, reasoningCount: 0 },
        completeness: {
          status: "not_found",
          method,
          reasons,
          reachedTop,
          reachedBottom,
          windows,
          extractorVersion: EXTRACTOR_VERSION
        }
      };
    }

    const status = reachedTop && reachedBottom && !stoppedEarly && reasons.length === 0 ? "complete" : "partial";
    const finalMessages = messages.map((m, idx) => ({
      index: idx + 1,
      role: m.role,
      content: m.content || "",
      reasoning: m.reasoning || ""
    }));

    return {
      ...first,
      title: titleFromMessages(cleanTitle(opts.title || doc.title, first.platform), finalMessages),
      messages: finalMessages,
      stats: {
        ...first.stats,
        messageCount: finalMessages.length,
        reasoningCount: finalMessages.filter((m) => Boolean(m.reasoning)).length,
        formulaCount: messages.reduce((sum, m) => sum + (m.formulaCount || 0), 0),
        codeBlockCount: messages.reduce((sum, m) => sum + (m.codeBlockCount || 0), 0)
      },
      completeness: {
        status,
        method,
        reasons,
        reachedTop,
        reachedBottom,
        windows,
        extractorVersion: EXTRACTOR_VERSION
      }
    };
  }

  return {
    PLATFORM_LABELS,
    EXTRACTOR_VERSION,
    detectPlatform,
    isSupportedPlatform,
    cleanTitle,
    extractConversation,
    scrollCollectMessages,
    stitchWindow,
    normalizeMarkdown,
    splitLiteralThinkTags
  };
});
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./markdown_text.js"));
  } else {
    root.ChatVaultExporter = factory(root.ChatVaultText);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (textTools) {
  "use strict";

  const EXPORTER_VERSION = "1.2.1";

  const STATUS_LABELS = {
    complete: "完整",
    partial: "部分导出",
    current_range: "已读取当前范围",
    not_found: "未找到对话",
    unsupported: "不支持的页面",
    sample: "示例数据"
  };

  /**
   * YAML scalar that round-trips exactly: a JSON string is a valid YAML double-quoted scalar,
   * so newlines, backslashes, quotes and `---` are preserved instead of breaking the frontmatter.
   * U+2028/U+2029 are escaped explicitly so YAML 1.1 parsers do not treat them as line breaks.
   */
  function yamlString(val) {
    return JSON.stringify(String(val == null ? "" : val))
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  }

  function stripThinkTags(text) {
    return textTools.splitLiteralThinkTags(text);
  }

  function messageBody(msg, includeReasoning) {
    const body = String(msg.content || "");
    return includeReasoning || msg.role === "user" ? body : stripThinkTags(body);
  }

  function messagePreview(msg, includeReasoning, max) {
    const body = messageBody(msg, includeReasoning);
    return preview(body || (includeReasoning ? msg.reasoning : ""), max);
  }

  function preview(text, max) {
    const flat = String(text || "").replace(/\s+/g, " ").trim();
    return flat.length > max ? `${flat.slice(0, max)}…` : flat;
  }

  function completenessOf(conversation) {
    const c = (conversation && conversation.completeness) || {};
    const status = c.status || "current_range";
    return {
      status,
      label: STATUS_LABELS[status] || status,
      reasons: Array.isArray(c.reasons) ? c.reasons : [],
      method: c.method || "",
      extractorVersion: c.extractorVersion || ""
    };
  }

  function formatFrontmatter(conversation, options = {}) {
    const messages = Array.isArray(conversation.messages) ? conversation.messages : [];
    const first = messages[0];
    const last = messages[messages.length - 1];
    const c = completenessOf(conversation);
    const platform = conversation.platform || "deepseek";

    const lines = [
      "---",
      `title: ${yamlString(conversation.title || "AI Conversation")}`,
      `source: ${yamlString(conversation.platformLabel || conversation.platform || "DeepSeek")}`,
      `platform: ${yamlString(platform)}`,
      `url: ${yamlString(conversation.url || "")}`,
      `exported_at: ${yamlString(conversation.exportedAt || new Date().toISOString())}`,
      `message_count: ${messages.length}`,
      `export_status: ${yamlString(c.status)}`,
      `export_status_label: ${yamlString(c.label)}`
    ];
    if (c.reasons.length) {
      lines.push("export_notes:");
      for (const r of c.reasons) lines.push(`  - ${yamlString(r)}`);
    }
    if (first) lines.push(`first_message_preview: ${yamlString(messagePreview(first, options.includeReasoning !== false, 60))}`);
    if (last) lines.push(`last_message_preview: ${yamlString(messagePreview(last, options.includeReasoning !== false, 60))}`);
    lines.push(`exporter: ${yamlString(`ChatVault ${EXPORTER_VERSION}`)}`);
    lines.push("tags:", `  - ${yamlString("ai-chat")}`, `  - ${yamlString(platform)}`, "---", "");
    return lines.join("\n");
  }

  function statusFooter(conversation) {
    const c = completenessOf(conversation);
    const count = Array.isArray(conversation.messages) ? conversation.messages.length : 0;
    const when = conversation.exportedAt || new Date().toISOString();
    return `> 由 ChatVault ${EXPORTER_VERSION} 导出 · ${c.label} · ${count} 条消息 · ${when}`;
  }

  function statusCallout(conversation) {
    const c = completenessOf(conversation);
    if (c.status === "complete") return "";
    const count = Array.isArray(conversation.messages) ? conversation.messages.length : 0;
    const why = c.reasons.length ? c.reasons.join("；") : "未做完整性校验";
    return `> **ChatVault 提示：${c.label}**。本文件只包含已读取到的 ${count} 条消息。原因：${why}`;
  }

  function formatConversationMarkdown(conversation, options) {
    const conv = conversation || { title: "AI Conversation", messages: [] };
    const opts = options || {};
    const includeFrontmatter = opts.includeFrontmatter !== false;
    const includeReasoning = opts.includeReasoning !== false;

    const lines = [];
    if (includeFrontmatter) {
      lines.push(formatFrontmatter(conv, opts));
    }

    lines.push(`# ${conv.title || "AI Conversation"}`);
    lines.push("");

    const callout = statusCallout(conv);
    if (callout) {
      lines.push(callout);
      lines.push("");
    }

    const messages = Array.isArray(conv.messages) ? conv.messages : [];
    for (const msg of messages) {
      const roleHeading = msg.role === "user" ? "## User" : "## Assistant";
      lines.push(roleHeading);
      lines.push("");

      const cleanReasoning = includeReasoning ? String(msg.reasoning || "").trim() : "";
      if (cleanReasoning) {
        lines.push("<details>");
        lines.push("<summary>Reasoning</summary>");
        lines.push("");
        lines.push(cleanReasoning);
        lines.push("");
        lines.push("</details>");
        lines.push("");
      }

      const body = messageBody(msg, includeReasoning);
      if (body) {
        lines.push(body);
        lines.push("");
      }
    }

    lines.push("---");
    lines.push("");
    lines.push(statusFooter(conv));

    return lines.join("\n") + "\n";
  }

  function formatConversationJson(conversation, options) {
    const conv = conversation || { title: "AI Conversation", messages: [] };
    const opts = options || {};
    const includeReasoning = opts.includeReasoning !== false;
    const c = completenessOf(conv);

    const messages = (conv.messages || []).map((m, idx) => {
      const item = {
        index: m.index || idx + 1,
        role: m.role,
        content: messageBody(m, includeReasoning)
      };
      if (includeReasoning && m.reasoning) {
        item.reasoning = m.reasoning;
      }
      return item;
    });

    return JSON.stringify(
      {
        schemaVersion: "1.1.0",
        exporter: `ChatVault ${EXPORTER_VERSION}`,
        title: conv.title || "AI Conversation",
        platform: conv.platform || "deepseek",
        platformLabel: conv.platformLabel || "DeepSeek",
        url: conv.url || "",
        exportedAt: conv.exportedAt || new Date().toISOString(),
        completeness: {
          status: c.status,
          label: c.label,
          reasons: c.reasons,
          method: c.method
        },
        includeReasoning,
        messageCount: messages.length,
        messages
      },
      null,
      2
    ) + "\n";
  }

  function buildSafeFilename(title, platform, ext) {
    const name = String(title || "chat-export")
      .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^[-.]+|[-.]+$/g, "");
    const clean = Array.from(name).slice(0, 56).join("").replace(/[.-]+$/, "");
    const prefix = platform && platform !== "generic" ? `${platform}-` : "";
    return `${prefix}${clean || "chat-export"}.${ext}`;
  }

  return {
    EXPORTER_VERSION,
    STATUS_LABELS,
    yamlString,
    formatFrontmatter,
    messagePreview,
    formatConversationMarkdown,
    formatConversationJson,
    buildSafeFilename,
    stripThinkTags
  };
});
