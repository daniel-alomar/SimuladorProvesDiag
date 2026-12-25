const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
const shots=process.env.SCREENSHOTS;
if(shots)mkdirSync(shots,{recursive:true});
import assert from 'node:assert/strict';
import check from './browser.mjs';
const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,chromiumSandbox:true});
try{
 const p=await b.newPage({locale:'ca-ES',reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(new URL('../index.html',import.meta.url).href);
 const view=(width,height)=>p.setViewportSize({width,height});
 const run=expr=>p.evaluate(expr),pause=ms=>p.waitForTimeout(ms),snap=name=>shots&&p.screenshot({path:join(shots,'cr-'+name+'.png')});
 await check({run,view,pause,snap,errors,assert});
}finally{await b.close()}
