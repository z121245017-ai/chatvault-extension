(()=>{var A=[{title:"\u591A\u5143\u5FAE\u79EF\u5206",subtitle:"\u504F\u5BFC \xB7 \u79EF\u5206 \xB7 \u5206\u6BB5\u51FD\u6570",text:String.raw`# 多元函数的局部与整体

## 从梯度到曲面积分

设温度场 $T(x,y,z)=x^2+y^2+z^2$。梯度给出温度上升最快的方向，偏导则描述沿坐标轴的变化率。

$$\nabla T=\begin{pmatrix}\frac{\partial T}{\partial x}\\\frac{\partial T}{\partial y}\\\frac{\partial T}{\partial z}\end{pmatrix}=\begin{pmatrix}2x\\2y\\2z\end{pmatrix}$$

在单位球面上，通量积分可由散度定理化为体积分：

$$\iint_{\partial V}\nabla T\cdot\mathrm{d}\mathbf{S}=\iiint_V\nabla^2T\,\mathrm{d}V=6\cdot\frac{4\pi}{3}=\boxed{8\pi}$$

## 二阶近似

取增量 $\mathbf{h}=(h_1,h_2)^{\mathsf{T}}$，二元函数在原点附近的展开为：

$$f(\mathbf{h})=f(0)+\nabla f(0)^{\mathsf{T}}\mathbf{h}+\frac{1}{2}\mathbf{h}^{\mathsf{T}}H_f(0)\mathbf{h}+o(\|\mathbf{h}\|^2)$$

| 观察量 | 数学形式 | 含义 |
| :--- | :--- | :--- |
| 梯度 | $\nabla f$ | 一阶变化方向 |
| Hessian | $H_f$ | 局部曲率 |
| 散度 | $\nabla\cdot\mathbf{F}$ | 流出的净密度 |

> 阅读提示：梯度是向量，散度是标量。不要把这两个算子混在一起。

### 练习

$$g(x)=\begin{cases}\frac{\sin x}{x},&x\ne0\\1,&x=0\end{cases}$$

证明 $g$ 在原点连续，并求它的二阶导数。`},{title:"\u91CF\u5B50\u529B\u5B66",subtitle:"\u77E9\u9635 \xB7 \u671F\u671B\u503C \xB7 \u4E09\u7EBF\u8868",text:String.raw`# 二能级系统的测量

## 用矩阵表示自旋

泡利矩阵描述自旋沿三个方向的分量。这里保留复数与矩阵元素，方便继续推导。

$$\sigma_x=\begin{pmatrix}0&1\\1&0\end{pmatrix},\quad\sigma_y=\begin{pmatrix}0&-i\\i&0\end{pmatrix},\quad\sigma_z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$$

设 $|\psi\rangle=\alpha|0\rangle+\beta|1\rangle$，归一化条件是 $|\alpha|^2+|\beta|^2=1$。

$$\langle\sigma_z\rangle=\langle\psi|\sigma_z|\psi\rangle=|\alpha|^2-|\beta|^2$$

| 观测方向 | 算符 | 本征值 |
| --- | --- | --- |
| x 方向 | $\sigma_x$ | $\pm1$ |
| y 方向 | $\sigma_y$ | $\pm1$ |
| z 方向 | $\sigma_z$ | $\pm1$ |

## 时间演化

$$i\hbar\frac{\partial}{\partial t}|\psi(t)\rangle=\hat{H}|\psi(t)\rangle$$

定理：厄米算符的本征值为实数。

证明：对本征方程取共轭转置，与原方程结合，利用归一化条件即可得到结论。

题目：给定 $\alpha=\beta=1/\sqrt{2}$，求 z 方向测量的概率分布。

解析：两种结果的概率均为 $1/2$，因此期望值为零。`},{title:"\u804C\u573A\u5206\u6790",subtitle:"\u53BB\u5BA2\u5957 \xB7 \u6D41\u7A0B\u56FE \xB7 \u6570\u636E\u8868",text:String.raw`好的，下面我将为你详细解答。

# 把交付周期缩短一周

> 结论摘要：先统一验收口径，再压缩等待时间。不要用更多会议换取表面进度。

## 等待比实施更久

本地演示数据：一次交付用了 18 天，其中 8 天在等待确认。以下只是排版样例，不是企业实测报告。[1][2]

| 环节 | 当前耗时 | 建议动作 |
| --- | --- | --- |
| 需求确认 | 5 天 | 合并重复问题 |
| 实施 | 7 天 | 保留连续工作时段 |
| 验收等待 | 6 天 | 提前约定验收清单 |

## 让下一步明确

~~~mermaid
flowchart LR
  A[统一需求] --> B[实施与自检]
  B --> C{验收通过}
  C -->|是| D[交付归档]
  C -->|否| B
~~~

若每周可减少两次等待，节省比例为 $r=\frac{t_{\mathrm{wait}}}{t_{\mathrm{total}}}$。

预算备注：单人费用 $100，材料费用约 $50-$80。这里是金额，不能排成公式。

希望对你有帮助！`.replaceAll("`","`")}];var D=Object.freeze({standard:{name:"\u6E05\u96C5\u6807\u51C6",pro:!1,font:"\u5B8B\u4F53",latin:"Times New Roman",size:24,heading:"\u9ED1\u4F53",line:360,margin:[1440,1440,1440,1440],color:"141517",indent:0},thesis:{name:"\u5B66\u4F4D\u8BBA\u6587",pro:!0,font:"\u5B8B\u4F53",latin:"Times New Roman",size:24,heading:"\u9ED1\u4F53",line:360,margin:[1440,1440,1440,1440],color:"141517",indent:480,numbering:!0},business:{name:"\u804C\u573A\u6C47\u62A5",pro:!0,font:"\u5FAE\u8F6F\u96C5\u9ED1",latin:"Arial",size:22,heading:"\u5FAE\u8F6F\u96C5\u9ED1",line:330,margin:[1200,1200,1200,1200],color:"1E4976",indent:0,zebra:!0},official:{name:"\u89C4\u8303\u516C\u6587",pro:!0,font:"\u4EFF\u5B8B",latin:"Times New Roman",size:32,heading:"\u9ED1\u4F53",line:560,exact:!0,margin:[2098,1474,1984,1587],color:"141517",indent:640},lecture:{name:"\u7406\u5DE5\u8BB2\u4E49",pro:!0,font:"\u5B8B\u4F53",latin:"Times New Roman",size:24,heading:"\u9ED1\u4F53",line:360,margin:[1200,1440,1200,1440],color:"141517",indent:0,practice:!0}}),M=Object.keys(D);function N(n,e){if(e!=="lecture")return n;let t=[];for(let s=0;s<n.length;s++){let c=n[s],r=s+1;for(;n[r]?.type==="space";)r++;c.type==="paragraph"&&/^(题目|练习)[：:]/.test(c.text||"")&&n[r]?.type==="paragraph"&&/^解析[：:]/.test(n[r].text||"")?(t.push({type:"exercise",question:c,solution:n[r]}),s=r):t.push(c)}return t}function f(n){return String(n??"").toWellFormed().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,"\uFFFD").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")}function g(n){return(n||[]).map(e=>{if(e.type==="formula"){let t=e.formula;return t.result.ok?`<span class="formula ${t.display?"display-formula":""}" tabindex="0" data-equation="${t.id}" data-start="${t.sourceStart}" data-end="${t.sourceEnd}" aria-label="\u516C\u5F0F ${t.id}\uFF0C\u5B9A\u4F4D\u539F\u6587">${t.result.mathml}<span class="formula-label">\u5BFC\u51FA\u540E\u53EF\u7F16\u8F91 \xB7 \u975E\u622A\u56FE \xB7 EQ.${String(t.id).padStart(2,"0")}</span></span>`:`<code class="formula-fallback" title="${f(t.result.warning)}">${f(t.raw)}</code>`}if(e.type==="strong"||e.type==="em"||e.type==="del"){let t={strong:"strong",em:"em",del:"s"}[e.type];return`<${t}>${g(e.tokens)}</${t}>`}return e.type==="codespan"?"<code>"+f(e.text)+"</code>":e.type==="br"?"<br>":e.type==="link"?g(e.tokens)+' <span class="link-text">('+f(e.href)+")</span>":e.type==="image"?'<span class="image-note">[\u56FE\u7247\uFF1A'+f(e.text)+"]</span>":e.tokens?g(e.tokens):f(e.text||e.raw||"")}).join("")}function k(n,e="standard"){return N(n,e).map(t=>{if(t.type==="space")return"";if(t.type==="exercise")return'<div class="exercise-card"><section><strong>\u9898\u76EE</strong><p>'+g(t.question.tokens).replace(/^(?:题目|练习)[：:]\s*/,"")+"</p></section><section><strong>\u89E3\u6790</strong><p>"+g(t.solution.tokens).replace(/^解析[：:]\s*/,"")+'</p></section></div><div class="practice-space">\u601D\u8003\u4E0E\u6F14\u7B97</div>';if(t.type==="heading")return`<h${Math.min(3,t.depth)}>${g(t.tokens)}</h${Math.min(3,t.depth)}>`;if(t.type==="table")return'<div class="table-wrap"><table><thead><tr>'+t.header.map(r=>"<th>"+g(r.tokens)+"</th>").join("")+"</tr></thead><tbody>"+t.rows.map(r=>"<tr>"+r.map(u=>"<td>"+g(u.tokens)+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";if(t.type==="code")return`<pre class="${t.lang==="mermaid"?"mermaid-source":""}"><code>${f(t.text)}</code></pre>`;if(t.type==="blockquote")return"<blockquote>"+k(t.tokens,e)+"</blockquote>";if(t.type==="list"){let r=t.ordered?"ol":"ul";return`<${r}${t.ordered?' start="'+Number(t.start)+'"':""}>`+t.items.map(u=>"<li>"+k(u.tokens,e)+"</li>").join("")+`</${r}>`}if(t.type==="hr")return"<hr>";if(t.type==="html")return"<p>"+f(t.raw)+"</p>";let s=e==="lecture"&&/^(题目|练习)[：:\s]/.test(t.text||"");return`<p${e==="lecture"&&/^(定理|证明|题目|解析|练习)[：:\s]/.test(t.text||"")?' class="theorem"':""}>`+(t.tokens?g(t.tokens):f(t.text||""))+"</p>"+(s?'<div class="practice-space">\u601D\u8003\u4E0E\u6F14\u7B97</div>':"")}).join("")}function C(n,e,t="application/vnd.openxmlformats-officedocument.wordprocessingml.document"){let s=URL.createObjectURL(new Blob([e],{type:t})),c=document.createElement("a");c.href=s,c.download=n,document.body.append(c),c.click(),c.remove(),setTimeout(()=>URL.revokeObjectURL(s),1500)}var _={crv:"Ed25519",x:"UgnvKdTRZoN4gaad2LPnn30nw_62NUDcyblb268bjr4",kty:"OKP"};var q=n=>Uint8Array.from(atob(n.replaceAll("-","+").replaceAll("_","/")),e=>e.charCodeAt(0));async function I(n,e,t=Math.floor(Date.now()/1e3)){try{if(typeof n!="string"||n.length>4096||!/^CV2\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(n))return null;let[s,c,r]=n.split("."),u=q(c),p=q(r);if(p.length!==64)return null;let b=await crypto.subtle.importKey("jwk",e,{name:"Ed25519"},!1,["verify"]);if(!await crypto.subtle.verify("Ed25519",b,p,new TextEncoder().encode(s+"."+c)))return null;let d=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(u));return d.v!==2||d.product!=="chatvault"||d.tier!=="pro"||typeof d.id!="string"||d.id.length<8||!Number.isSafeInteger(d.issuedAt)||d.issuedAt>t+300||d.expiresAt!==null&&(!Number.isSafeInteger(d.expiresAt)||d.expiresAt<=t||d.expiresAt<=d.issuedAt)?null:Object.freeze(d)}catch{return null}}var L=n=>I(n,_);async function j(){let n="";try{n=localStorage.getItem("chatvault-license-v2")||""}catch{}let e=document.getElementById("licenseDialog"),t=document.getElementById("licenseInput"),s=document.getElementById("licenseMessage"),c=async()=>{let r=await L(n);return r||(n=""),document.querySelectorAll("[data-license-state]").forEach(u=>u.textContent=r?"Pro \u5DF2\u6FC0\u6D3B":"\u6FC0\u6D3B Pro"),r};return document.querySelectorAll("[data-open-license]").forEach(r=>r.addEventListener("click",()=>{s.textContent="\u6E05\u96C5\u6807\u51C6\u7248\u6C38\u4E45\u514D\u8D39\uFF0C\u5168\u90E8\u516C\u5F0F\u53EF\u7F16\u8F91\u3002Pro \u589E\u52A0\u56DB\u5957\u7248\u5F0F\u548C\u6574\u7406\u5DE5\u5177\u3002",t.value="",e.showModal()})),document.getElementById("closeLicense").addEventListener("click",()=>e.close()),document.getElementById("activateLicense").addEventListener("click",async()=>{let r=t.value.trim();if(!await L(r)){s.textContent="\u6FC0\u6D3B\u7801\u65E0\u6548\u6216\u5DF2\u5230\u671F\uFF0C\u8BF7\u6838\u5BF9\u5B8C\u6574\u5185\u5BB9\u3002";return}try{localStorage.setItem("chatvault-license-v2",r),n=r,await c(),s.textContent="\u6FC0\u6D3B\u6210\u529F\uFF0C\u65AD\u7F51\u65F6\u4E5F\u53EF\u4EE5\u4F7F\u7528\u3002",e.close(),document.dispatchEvent(new Event("license-changed"))}catch{s.textContent="\u6D4F\u89C8\u5668\u672A\u5141\u8BB8\u4FDD\u5B58\u6FC0\u6D3B\u4FE1\u606F\uFF0C\u8BF7\u68C0\u67E5\u672C\u5730\u5B58\u50A8\u8BBE\u7F6E\u3002"}}),await c(),{get token(){return n},isPro:()=>L(n),show(){e.showModal()}}}(async()=>{let n=globalThis.ChatVaultEngine,e=a=>document.getElementById(a),t=e("source"),s=e("paperStack"),c=e("workStatus"),r=e("template"),u=0,p=null,b=0,d=null,T,$,w=()=>({template:r.value,clean:e("clean").checked,citations:e("citations").checked,reasoning:e("reasoning").checked,mermaid:e("diagrams").checked,license:$?.token,renderDiagram:n.renderDiagram});function S(){let a=e("previewStage").clientWidth-40;s.style.zoom=String(Math.min(1,a/794))}new ResizeObserver(S).observe(e("previewStage"));function z(a){s.style.zoom="1",s.replaceChildren();let i=document.createElement("div");i.innerHTML=a;let o,l,h=0,y=()=>{o=document.createElement("article"),o.className="paper template-"+r.value,o.dataset.template=r.value,l=document.createElement("div"),l.className="paper-body",o.append(l);let x=document.createElement("div");x.className="paper-footer",x.innerHTML="<span>CHATVAULT \xB7 \u6392\u7248\u9884\u89C8</span><span>"+String(++h).padStart(2,"0")+"</span>",o.append(x),s.append(o)};y();for(let x of[...i.children]){if(l.append(x),l.scrollHeight>l.clientHeight+2&&l.children.length>1){x.remove();let E=l.lastElementChild&&/^H[1-6]$/.test(l.lastElementChild.tagName)?l.lastElementChild:null;E&&E.remove(),y(),E&&l.append(E),l.append(x)}x.offsetHeight>l.clientHeight&&(l.style.height="auto",o.style.minHeight="1123px",o.classList.add("long-block"),y())}e("pageCount").textContent=h+" \u9875\u9884\u89C8",S()}async function m(){let a=++u;c.textContent="";try{p=n.parseDocument(t.value,w()),e("wordCount").textContent=t.value.length.toLocaleString("zh-CN")+" \u5B57",e("formulaCount").textContent=String(p.formulas.length).padStart(2,"0")+" \u516C\u5F0F",e("scopeCount").textContent=t.value.trim()?"\u4EC5\u542B\u7C98\u8D34\u5185\u5BB9":"\u7B49\u5F85\u7C98\u8D34",e("exportWord").disabled=!t.value.trim(),e("cleanMeter").textContent="\u5DF2\u51C0\u51CF "+p.removedCount+" \u5B57 \xB7 \u4FDD\u7559 "+p.formulas.filter(i=>i.result.ok).length+" \u5904\u771F\u516C\u5F0F",e("templateNote").textContent=r.value==="standard"?"\u514D\u8D39\u4E0D\u9650\u6B21 \xB7 \u4E0D\u767B\u5F55 \xB7 \u65E0\u6C34\u5370":n.templates[r.value].name+($?.token?" \xB7 Pro \u5DF2\u6FC0\u6D3B\uFF0C\u53EF\u76F4\u63A5\u5BFC\u51FA":" \xB7 Pro \u8BD5\u6392\uFF0C\u5BFC\u51FA\u9700\u6FC0\u6D3B"),e("warnings").replaceChildren();for(let i of p.warnings){let o=document.createElement("li");o.textContent="\u7B2C "+i.id+" \u5904"+i.message,e("warnings").append(o)}if(e("warnings").hidden=!p.warnings.length,z(k(p.blocks,r.value)),e("diagrams").checked){for(let i of[...s.querySelectorAll(".mermaid-source")])try{let o=await n.renderDiagram(i.textContent);if(a!==u)return;let l=document.createElement("img");if(l.className="diagram-preview",l.alt="\u5728\u672C\u673A\u7ED8\u5236\u7684\u6D41\u7A0B\u56FE",l.src=o.dataURL,i.replaceWith(l),await l.decode(),a!==u)return}catch{a===u&&(c.textContent="\u6D41\u7A0B\u56FE\u672A\u80FD\u7ED8\u5236\uFF0C\u5BFC\u51FA\u65F6\u4F1A\u4FDD\u7559\u5B8C\u6574\u4EE3\u7801\u3002")}a===u&&z([...s.querySelectorAll(".paper-body")].flatMap(i=>[...i.children].map(o=>o.outerHTML)).join(""))}}catch(i){c.textContent=i.message,e("exportWord").disabled=!0}}function v(a,i=!1){if(!a)return;s.querySelectorAll(".formula.selected").forEach(y=>y.classList.remove("selected")),a.classList.add("selected");let o=Number(a.dataset.start),l=Number(a.dataset.end);t.setSelectionRange(o,l);let h=t.value.slice(0,o).split(`
`).length;e("sourcePosition").textContent="\u5DF2\u5B9A\u4F4D\u7B2C "+h+" \u884C \xB7 EQ."+a.dataset.equation.padStart(2,"0"),t.scrollTop=Math.max(0,(h-4)*24),i&&t.focus({preventScroll:!0})}s.addEventListener("pointerover",a=>v(a.target.closest(".formula"))),s.addEventListener("focusin",a=>v(a.target.closest(".formula"))),s.addEventListener("click",a=>v(a.target.closest(".formula"))),s.addEventListener("dblclick",a=>v(a.target.closest(".formula"),!0)),s.addEventListener("keydown",a=>{a.key==="Enter"&&(v(a.target.closest(".formula"),!0),a.preventDefault())}),t.addEventListener("input",()=>{b=null,e("sampleLabel").textContent="\u4F60\u7684\u539F\u7A3F",clearTimeout(T),T=setTimeout(m,160)}),r.addEventListener("change",()=>{r.value==="business"&&(e("clean").checked=!0),m()}),e("reasoning").addEventListener("change",m),e("diagrams").addEventListener("change",m);for(let a of["clean","citations"])e(a).addEventListener("change",()=>{let i=n.parseDocument(t.value,w()),o=e("diffPulse");o.replaceChildren();for(let l of i.removed){let h=document.createElement("del");h.textContent=l.text,o.append(h)}o.hidden=!i.removed.length,o.classList.remove("pulse"),o.offsetWidth,o.classList.add("pulse"),m()});for(let[a,i]of A.entries()){let o=document.createElement("button");o.className="sample-button",o.textContent=i.title,o.title=i.subtitle,o.dataset.sample=String(a),o.addEventListener("click",()=>{b===null&&d===null&&(d=t.value),t.value=i.text,b=a,e("sampleLabel").textContent="\u5185\u7F6E\u6392\u7248\u6837\u4F8B \xB7 "+i.title,e("restoreDraft").disabled=d===null,m()}),e("samples").append(o)}e("restoreDraft").addEventListener("click",()=>{d!==null&&(t.value=d,d=null,b=null,e("restoreDraft").disabled=!0,e("sampleLabel").textContent="\u4F60\u7684\u539F\u7A3F",m())}),e("clearSource").addEventListener("click",()=>{t.value&&d===null&&(d=t.value),t.value="",b=null,e("restoreDraft").disabled=d===null,e("sampleLabel").textContent="\u4F60\u7684\u539F\u7A3F",m(),t.focus()}),e("exportWord").addEventListener("click",async()=>{let a=t.value,i=w(),o=JSON.stringify(i);e("exportWord").disabled=!0,c.textContent="\u6B63\u5728\u672C\u673A\u6392\u7248\u2026";try{let l=await n.createDocx(a,i);if(a!==t.value||o!==JSON.stringify(w()))throw Error("\u539F\u7A3F\u6216\u7248\u5F0F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u518D\u6B21\u5BFC\u51FA\u3002");C("ChatVault-"+n.templates[i.template].name+".docx",l.bytes),c.textContent="\u5DF2\u751F\u6210 Word \xB7 "+l.editableCount+" \u5904\u53EF\u7F16\u8F91\u516C\u5F0F"+(l.warnings.length?" \xB7 "+l.warnings.length+" \u6761\u6392\u7248\u63D0\u793A":"")}catch(l){c.textContent=l.message,/Pro/.test(l.message)&&$.show()}finally{e("exportWord").disabled=!t.value.trim()}}),e("exportMd").addEventListener("click",()=>C("ChatVault-\u539F\u7A3F.md",t.value,"text/markdown;charset=utf-8")),e("exportJson").addEventListener("click",()=>C("ChatVault-\u539F\u7A3F.json",JSON.stringify({version:2,scope:"pasted_content",content:t.value},null,2),"application/json;charset=utf-8"));for(let a of document.querySelectorAll("[data-mobile-tab]"))a.addEventListener("click",()=>{document.body.dataset.mobileView=a.dataset.mobileTab,document.querySelectorAll("[data-mobile-tab]").forEach(i=>i.setAttribute("aria-pressed",String(i===a))),a.dataset.mobileTab==="preview"&&m(),S()});e("saveOffline").addEventListener("click",()=>{if(location.protocol==="file:"){c.textContent="\u4F60\u6B63\u5728\u4F7F\u7528\u79BB\u7EBF\u7248\uFF0C\u53EF\u76F4\u63A5\u4FDD\u7559\u5F53\u524D\u6587\u4EF6\u3002";return}let a=document.createElement("a");a.href="chatvault-workbench-offline.html",a.download="chatvault-workbench-offline.html",a.click()}),document.addEventListener("license-changed",m),$=await j(),t.value=A[0].text,await m(),document.body.dataset.ready="true"})().catch(n=>{document.getElementById("workStatus").textContent=n.message});})();
