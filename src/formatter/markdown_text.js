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
