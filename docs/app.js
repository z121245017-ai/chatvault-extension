(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const html = [
    '<div data-role="user">为什么要在 Softmax 中减去最大值？</div>',
    '<div data-role="assistant">',
    '  <div class="ds-think-content">先比较指数的取值范围。</div>',
    '  <div class="ds-markdown"><p>先求最大值 <span class="katex" data-tex="m = \\max_i z_i"></span>。</p>',
    '  <pre><code class="language-python">m = max(logits)\nshifted = [z - m for z in logits]</code></pre></div>',
    '</div>'
  ].join('\n');
  const doc = new DOMParser().parseFromString(html, "text/html");
  const sample = ChatVaultExtractor.extractConversation(doc, {
    title: "Softmax 归档示例", url: "https://chat.deepseek.com/", exportedAt: "2026-12-01T00:00:00Z"
  });
  sample.completeness = {status:"sample", reasons:["这是用于试改格式的本地示例"]};
  $("demoInputHtml").textContent = html;
  function render() {
    $("demoOutputMd").textContent = ChatVaultExporter.formatConversationMarkdown(sample, {
      includeFrontmatter:$("demoFrontmatter").checked, includeReasoning:$("demoReasoning").checked
    });
  }
  $("demoFrontmatter").addEventListener("change",render);
  $("demoReasoning").addEventListener("change",render);
  $("demoDownloadMd").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([$("demoOutputMd").textContent],{type:"text/markdown;charset=utf-8"}));
    const link=document.createElement("a"); link.href=url; link.download="ChatVault-格式示例.md"; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  render();
})();
