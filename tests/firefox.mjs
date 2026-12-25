import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import check from './browser.mjs';
const shots=process.env.SCREENSHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const profile=fs.mkdtempSync(join(tmpdir(),'diagnostic-firefox-'));
const browser=spawn(process.env.FIREFOX||'firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','0','about:blank']);
const exited=new Promise(resolve=>browser.once('exit',resolve));
try {
 const endpoint=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Firefox startup timeout')),15000);
  const processOutput=data=>{
   const url=data.toString().match(/ws:\/\/(?:127\.0\.0\.1|localhost):\d+/);
   if(url){clearTimeout(timer);resolve(url[0]);}
  };
  browser.stderr.on('data',processOutput);
  browser.stdout.on('data',processOutput);
  browser.once('error',err=>{clearTimeout(timer);reject(err)});
 });
 await verify(endpoint);
}finally{
 if(browser.pid){
  if(browser.exitCode===null)browser.kill();
  await exited;
 }
 fs.rmSync(profile,{recursive:true,force:true});
}
async function verify(endpoint){
const ws=new WebSocket(endpoint+'/session');
await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail});
let id=0;
const pending=new Map(),errors=[];
ws.onmessage=({data})=>{
 const msg=JSON.parse(data);
 if(msg.method==='log.entryAdded' && msg.params.level==='error')errors.push(msg.params.text);
 if(!pending.has(msg.id))return;
 const [ok,fail]=pending.get(msg.id);pending.delete(msg.id);
 if(msg.error)fail(Error(msg.message));else ok(msg.result);
};
function send(method,params={}){return new Promise((ok,fail)=>{pending.set(++id,[ok,fail]);ws.send(JSON.stringify({id,method,params}))})}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
try{
 await send('session.new',{capabilities:{alwaysMatch:{}}});
 await send('session.subscribe',{events:['log.entryAdded']});
 const {context}= (await send('browsingContext.getTree')).contexts[0];
 async function run(expression){
  const r=await send('script.evaluate',{expression:'JSON.stringify('+expression+')',target:{context},awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.text);
  return r.result.value?JSON.parse(r.result.value):null;
 }
 await send('browsingContext.navigate',{context,url:new URL('../index.html',import.meta.url).href,wait:'complete'});
 const view=async(width,height)=>send('browsingContext.setViewport',{context,viewport:{width,height},devicePixelRatio:1});
 const snap=async name=>{if(!shots)return;const r=await send('browsingContext.captureScreenshot',{context});fs.writeFileSync(join(shots,'ff-'+name+'.png'),Buffer.from(r.data,'base64'))};
 await check({run,view,snap,pause,errors,assert});
}finally{await send('session.end').catch(()=>{});ws.close()}
}
