import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version=require('../manifest.json').version;
const work=fs.mkdtempSync(path.join(os.tmpdir(),'chatvault-posters-'));
const ICON_SVG = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
  </defs>
  <rect x="8" y="8" width="112" height="112" rx="26" fill="url(#bg)"/>
  <rect x="24" y="28" width="80" height="72" rx="14" fill="#ffffff" fill-opacity="0.96"/>
  <path d="M38 48h52M38 64h36" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/>
  <path d="M84 62v22m0 0l-9-9m9 9l9-9" stroke="#059669" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;

const imageUrl=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64');

async function main(){
  if (process.argv.includes('--icons')) {
    const browser=await chromium.launch({channel:'chromium',headless:true});
    try {
      for (const size of [16, 48, 128]) {
        const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
        await page.setContent(
          `<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;">${ICON_SVG(size)}</body></html>`
        );
        await page.screenshot({
          path: path.join(root, "icons", `icon${size}.png`),
          omitBackground: true
        });
        await page.close();
      }
    } finally { await browser.close(); }
  }
  fs.copyFileSync(path.join(root,'assets','wechat-coffee-light.png'),path.join(root,'docs','assets','wechat-coffee-light.png'));
  execFileSync('bash',[path.join(root,'scripts/package.sh')]);
  execFileSync(process.execPath,[path.join(root,'tests/release-journey.cjs'),path.join(root,'dist','chatvault-extension-v'+version+'.zip'),work,'--capture']);
  const browser=await chromium.launch({channel:'chromium',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const style='*{box-sizing:border-box}body{margin:0;font:20px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#18372f;background:#f1f7f3}main{padding:48px 64px;height:800px}header{display:flex;align-items:center;gap:12px;font-weight:650;color:#356258}header img{width:36px}h1{font-size:46px;letter-spacing:-1.3px;margin:22px 0 26px}section{display:grid;grid-template-columns:430px 1fr;gap:44px}h2{font-size:18px;margin:0 0 10px;color:#315749}figure{margin:0}figure img{width:auto;max-width:430px;max-height:530px;object-fit:contain;border:1px solid #cddcd6;border-radius:12px}pre{margin:0;border:1px solid #cddcd6;border-radius:12px;background:#fff;padding:22px 26px;height:521px;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;font:18px/1.4 ui-monospace,"PingFang SC",monospace}';
    for(const [state,heading,md,file] of [
      ['complete','把对话存成 Markdown，保留代码里的空行','示例导出.md','screenshot-1-overview.png'],
      ['partial','回复仍在生成时，文件会写明读取范围','部分导出.md','screenshot-2-popup.png']
    ]){
      await page.setContent('<meta charset="utf-8"><style>'+style+'</style><main><header><img id="logo">ChatVault <span></span></header><h1></h1><section><figure><h2>扩展弹窗</h2><img id="capture"></figure><div><h2>实际下载的 Markdown 摘录</h2><pre></pre></div></section></main>');
      const source=fs.readFileSync(path.join(work,md),'utf8');
      const excerpt=state==='complete'?source.slice(source.indexOf('### 保留代码原文'),source.indexOf('## User',source.indexOf('### 保留代码原文'))).trim():source;
      await page.evaluate(async ({heading,version,img,logo,excerpt})=>{
        document.querySelector('h1').textContent=heading; document.querySelector('header span').textContent='v'+version;
        document.querySelector('pre').textContent=excerpt; document.querySelector('#capture').src=img; document.querySelector('#logo').src=logo;
        await Promise.all([...document.images].map(im=>im.decode()));
      },{heading,version,img:imageUrl(path.join(work,state+'.png')),logo:imageUrl(path.join(root,'icons/icon128.png')),excerpt});
      await page.screenshot({path:path.join(root,'store-assets',file)});
    }
  } finally { await browser.close(); }
}
try { await main(); } finally { fs.rmSync(work,{recursive:true,force:true}); }
