// Exercise the installed ZIP, the active tab, and bytes produced by the popup's download buttons.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const version = require('../manifest.json').version;
const archive = process.argv[2] || path.join(root, 'dist', 'chatvault-extension-v' + version + '.zip');
const output = process.argv[3];
const base = 'https://chat.deepseek.com';
const code = 'def keep(text):  \n\n\n    return "<think>代码示例</think>"\n\n';
const question = '如何保留代码中的空行和 <think> 示例？';
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const chat = '<title>代码归档笔记 - DeepSeek</title><aside class="scroll" style="height:20px;overflow:auto"><div style="height:9500px">旁栏记录</div></aside>' +
  '<main><div class="ds-virtual-list-visible-items"><div class="_9663006" data-virtual-list-item-key="u1">' + esc(question) + '</div>' +
  '<div class="ds-message" data-role="assistant" data-virtual-list-item-key="a1"><div class="ds-think-content"><div class="ds-markdown">先区分原文和模型的思考。</div></div>' +
  '<div class="ds-markdown"><h3>保留代码原文</h3><p>正文与代码可以分开核对。</p><div class="md-code-block-banner"><span>python</span><button>复制代码</button></div>' +
  '<pre><code class="hljs language-python">' + esc(code) + '</code></pre><p>行内公式 <span class="katex"><annotation encoding="application/x-tex">x^2</annotation></span>。</p>' +
  '<table><tr><th>项目</th><th>要求</th></tr><tr><td>空行</td><td>保留 | 顺序</td></tr></table></div></div>' +
  '<div data-ds-role="user" data-virtual-list-item-key="u2"><div data-role="user">继续</div></div>' +
  '<div class="ds-message" data-role="assistant" data-virtual-list-item-key="a2"><div class="ds-think-content">这一条只有思考片段。</div></div></div></main>';
const long = '<title>长对话 - DeepSeek</title><main id="sc" style="height:180px;overflow-y:auto">' +
  Array.from({length:160}, (_,i)=>'<div class="ds-message" data-role="'+(i%2?'assistant':'user')+'" style="height:85px">条目 '+i+'</div>').join('')+'</main>';
const partial = '<title>对话生成中 - DeepSeek</title><main><div data-role="user">原始问题</div><div data-role="assistant">还在生成</div><button aria-label="停止生成">停止</button></main>';
const routes = new Map([['/share/normal',chat],['/share/stream',partial],['/a/chat/s/long',long],['/share/expired','<title>失效</title><main>分享已失效</main>']]);
const banner = lang => '<div class="md-code-block-banner"><span>' + lang + '</span><button>复制</button></div>';
routes.set('/share/languages', '<main><div data-role="assistant"><div class="ds-markdown">' +
  banner('Python') + '<pre><code>a = 1</code></pre>' +
  banner('SQL') + '<div><pre><code>SELECT 1;</code></pre></div>' +
  '<pre><code>未指定语言</code></pre></div></div></main>');

async function run() {
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'chatvault-journey-'));
  const ext=path.join(tmp,'extension'); fs.mkdirSync(ext); execFileSync('unzip',['-q',archive,'-d',ext]);
  const cx=await chromium.launchPersistentContext(path.join(tmp,'profile'),{channel:'chromium',headless:true,
    viewport:{width:420,height:850},acceptDownloads:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
  let passed=0;
  const errors=[];
  const check=async(name,fn)=>{await fn(); console.log('PASS '+(++passed)+' '+name)};
  const watch=page=>page.on('pageerror',e=>errors.push(e.message));
  try {
    await cx.route(/^https?:\/\//,route=>{
      const url=new URL(route.request().url()); const html=url.origin===base&&routes.get(url.pathname);
      return html ? route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}) : route.abort();
    });
    const manager=await cx.newPage(); await manager.goto('chrome://extensions/');
    const item=manager.locator('extensions-item').filter({hasText:'ChatVault'}).first(); await item.waitFor();
    const id=await item.getAttribute('id'); await manager.close();
    const pop=await cx.newPage(); watch(pop); await pop.goto('chrome-extension://'+id+'/popup.html');
    const page=await cx.newPage(); watch(page);
    const click=id=>pop.evaluate(id=>document.getElementById(id).click(),id);
    const status=s=>pop.waitForFunction(s=>document.querySelector('#statusPill').dataset.status===s,s);
    const open=async(route,s)=>{await page.goto(base+route); await page.bringToFront(); await click('btnRefreshPage'); await status(s)};
    async function download(id) {
      const event=pop.waitForEvent('download',{timeout:8000}); await click(id);
      const f=await event; assert.equal(await f.failure(),null);
      return { filename:f.suggestedFilename(), text:fs.readFileSync(await f.path(),'utf8') };
    }
    await open('/share/normal','complete');
    async function capture(name) {
      if (process.argv[4] !== '--capture' || !output) return;
      fs.mkdirSync(output, {recursive:true});
      const end = await pop.locator('.cta-panel').boundingBox();
      await pop.screenshot({path:path.join(output,name+'.png'),animations:'disabled',clip:{x:0,y:0,width:400,height:Math.ceil(end.y+end.height+10)}});
    }
    await capture('complete');
    await check('下载 Markdown 和 JSON，逐角色、代码字节、公式、表格与预览回读',async()=>{
      const md=await download('btnExportMd'), json=await download('btnExportJson'), data=JSON.parse(json.text);
      assert.equal(md.text, await pop.textContent('#markdownPreview'));
      assert.deepEqual(data.messages.map(m=>m.role),['user','assistant','user','assistant']);
      assert.equal(data.messages[0].content,question);
      assert.equal(data.messages[1].reasoning,'先区分原文和模型的思考。');
      const fence='```python\n'+code+'```';
      assert.ok(data.messages[1].content.includes(fence)&&md.text.includes(fence));
      assert.match(md.text,/\$x\^2\$/); assert.ok(md.text.includes('保留 \\| 顺序'));
      assert.doesNotMatch(md.text,/旁栏记录|复制代码/);
      assert.equal(data.completeness.status,'complete');
      if(output) { fs.mkdirSync(output,{recursive:true}); fs.writeFileSync(path.join(output,'示例导出.md'),md.text); fs.writeFileSync(path.join(output,'示例导出.json'),json.text); }
    });
    await check('示例展开和收起时保留真实来源与可下载的同一份对话',async()=>{
      const previous=await pop.textContent('#markdownPreview');
      await click('btnLoadSample'); assert.ok(await pop.locator('#samplePreview').isVisible());
      assert.equal(await pop.textContent('#markdownPreview'),previous);
      assert.equal((await download('btnExportMd')).text,previous);
      await click('btnLoadSample'); assert.ok(await pop.locator('#samplePreview').isHidden());
    });
    await check('关闭思考同时覆盖 YAML、预览、首末摘要、剪贴板和 JSON，保留教学代码',async()=>{
      await click('toggleReasoning');
      const md=(await download('btnExportMd')).text;
      assert.equal(md,await pop.textContent('#markdownPreview'));
      assert.doesNotMatch(md,/先区分原文和模型的思考。|这一条只有思考片段。/);
      assert.ok(md.includes(code)&&md.includes(question));
      assert.doesNotMatch(await pop.locator('#rangeList').innerText(),/这一条只有思考片段。/);
      const data=JSON.parse((await download('btnExportJson')).text);
      assert.ok(data.messages.every(m=>!('reasoning' in m))); assert.ok(data.messages[1].content.includes(code));
      await pop.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.copiedArchive=text}});
      await click('btnCopyMd'); await pop.waitForFunction(()=>typeof window.copiedArchive==='string'); assert.equal(await pop.evaluate(()=>window.copiedArchive),md);
      await click('toggleFrontmatter'); assert.ok(!(await download('btnExportMd')).text.startsWith('---'));
    });
    await check('SPA 切换来源后清掉旧预览和下载入口，读取失效页不生成示例',async()=>{
      await page.evaluate(()=>history.pushState({},'', '/share/changed'));
      await click('btnExportMd');
      await pop.waitForFunction(()=>document.querySelector('#btnExportMd').disabled);
      assert.doesNotMatch(await pop.textContent('#markdownPreview'),/代码归档笔记/);
      await open('/share/expired','not_found'); assert.ok(await pop.isDisabled('#btnExportJson'));
    });
    await check('生成中按部分导出，文件在关闭 YAML 后仍写明原因',async()=>{
      await open('/share/stream','partial'); await capture('partial'); const md=await download('btnExportMd');
      if (output) fs.writeFileSync(path.join(output,'部分导出.md'),md.text);
      assert.match(md.text,/部分导出/); assert.match(md.text,/仍在生成/);
    });
    await check('同一回复的 Python、SQL 和无标签代码各自使用对应围栏',async()=>{
      await open('/share/languages','complete');
      const data=JSON.parse((await download('btnExportJson')).text);
      const expected=['```python\na = 1\n```', '```sql\nSELECT 1;\n```', '```\n未指定语言\n```'].join('\n\n');
      assert.equal(data.messages[0].content,expected);
      assert.ok((await download('btnExportMd')).text.includes(expected));
    });
    await check('读取中关闭弹窗会停止滚动并恢复位置，旁栏不参与采集',async()=>{
      await page.goto(base+'/a/chat/s/long'); await page.bringToFront();
      const initial=await page.locator('#sc').evaluate(el=>{el.scrollTop=1800;return el.scrollTop});
      await click('btnRefreshPage');
      await page.waitForFunction(initial=>document.querySelector('#sc').scrollTop!==initial,initial);
      await pop.reload();
      // Close this reader too; a newly opened popup may have requested its own read.
      await pop.close();
      await page.waitForFunction(initial=>document.querySelector('#sc').scrollTop===initial,initial);
      await page.waitForTimeout(250); assert.equal(await page.locator('#sc').evaluate(el=>el.scrollTop),initial);
    });
    await check('真实工具栏打开、旧打印临时数据清理、偏好留存和离线预览',async()=>{
      const control=await cx.newPage(); await control.goto('chrome-extension://'+id+'/popup.html');
      await control.evaluate(()=>chrome.storage.local.set({chatvault_print_payload:{text:'temporary-old-print'},unrelated_preference:'keep',chatvault_scroll_collect:false}));
      await page.goto(base+'/share/normal'); await page.bringToFront();
      await control.evaluate(()=>chrome.action.openPopup());
      await control.waitForFunction(()=>chrome.extension.getViews({type:'popup'}).some(w=>w.document.querySelector('#statusPill')?.dataset.status==='current_range'));
      const snap=await control.evaluate(async()=>{
        const w=chrome.extension.getViews({type:'popup'})[0], d=w.document;
        return {text:d.querySelector('#statMessages').textContent,preview:d.querySelector('#markdownPreview').textContent,
          stored:await chrome.storage.local.get(null)};
      });
      assert.match(snap.text,/4 条/); assert.match(snap.preview,/当前范围/); assert.ok(!snap.preview.includes('先区分原文和模型的思考。'));
      assert.ok(!('chatvault_print_payload' in snap.stored)); assert.equal(snap.stored.unrelated_preference,'keep');
      assert.ok(!JSON.stringify(snap.stored).includes(question));
      const offline=await cx.newPage(); await offline.goto(pathToFileURL(path.join(ext,'popup.html')).href);
      await offline.click('#btnLoadSample'); assert.ok(await offline.locator('#samplePreview').isVisible()); assert.ok(await offline.isDisabled('#btnExportMd'));
    });
    await check('免安装试用在断网时用同版引擎生成示例，下载与预览逐字一致',async()=>{
      const demo=process.env.CHATVAULT_DEMO_DIR || path.join(root,'docs');
      const sources=['src/formatter/markdown_text.js','src/extractor/chat_extractor.js','src/formatter/markdown_exporter.js'];
      const bundled=sources.map(file=>fs.readFileSync(path.join(ext,file),'utf8')).join('');
      assert.equal(fs.readFileSync(path.join(demo,'assets','demo-runtime.js'),'utf8'),bundled);
      const page=await cx.newPage(); watch(page);
      await page.goto(pathToFileURL(path.join(demo,'index.html')).href);
      const preview=()=>page.textContent('#demoOutputMd');
      assert.match(await preview(), /先比较指数的取值范围/);
      await page.uncheck('#demoReasoning'); await page.uncheck('#demoFrontmatter');
      const text=await preview();
      assert.ok(!text.startsWith('---') && !text.includes('先比较指数的取值范围'));
      assert.match(text,/```python/); assert.ok(text.includes('m = \\max_i z_i'));
      const event=page.waitForEvent('download'); await page.click('#demoDownloadMd');
      const file=await event; assert.equal(await file.failure(),null);
      assert.equal(fs.readFileSync(await file.path(),'utf8'),text);
    });
    assert.deepEqual(errors,[]); console.log('ALL PACKAGE JOURNEYS PASSED: '+passed);
  } finally { await cx.close(); fs.rmSync(tmp,{recursive:true,force:true}); }
}
run().catch(e=>{console.error(e);process.exitCode=1});
