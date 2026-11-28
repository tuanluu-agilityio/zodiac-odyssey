import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { signs } from '../src/signs.js';

const url = process.env.ZODIAC_TEST_URL || 'http://127.0.0.1:4173/';
const guard = setTimeout(()=>{ console.error('Browser check timed out'); process.exit(1); },45000);
const browser = spawn(process.argv[2],['--no-sandbox','--disable-gpu','--disable-webgl','--remote-debugging-pipe','about:blank'],{stdio:['ignore','ignore','inherit','pipe','pipe'],windowsHide:true});
const writer = browser.stdio[3];
const reader = browser.stdio[4];
browser.on('exit',status=>{if(status && pending.size) {console.error('Chromium exited',status);process.exitCode=1;for(const [,reject] of pending.values()) reject(new Error('Chromium exited'));}});
const pending = new Map();
const errors = [];
let id = 0;
let buffer = '';
let sessionId;
reader.setEncoding('utf8');
reader.on('data',chunk => {
  buffer += chunk;
  const items = buffer.split('\0');
  buffer = items.pop();
  for (const item of items) receive(JSON.parse(item));
});
function receive(message) {
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
  if (message.id) {
    const [resolve,reject] = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
};
function call(method,params={}) {
  const request = ++id;
  return new Promise((resolve,reject) => {pending.set(request,[resolve,reject]);writer.write(JSON.stringify({id:request,method,params,sessionId})+'\0');});
}
async function js(expression) {
  const result = await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  assert.ok(!result.exceptionDetails,JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms));
try {
  const {targetId} = await call('Target.createTarget',{url:'about:blank'});
  ({sessionId} = await call('Target.attachToTarget',{targetId,flatten:true}));
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`window.lcp = 0; new PerformanceObserver(list=>{window.lcp=list.getEntries().at(-1).startTime;}).observe({type:'largest-contentful-paint',buffered:true});`});
  for (const [width,height] of [[1440,900],[768,1024],[390,844]]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
    await call('Page.navigate',{url});
    for (let attempt=0;attempt<50;attempt++) {
      if (await js('location.href === "'+url+'" && document.querySelectorAll(".sign-tile").length === 12')) break;
      await wait(80);
    }
    assert.equal(await js('document.querySelectorAll(".sign-tile").length'),12);
    assert.equal(await js('document.documentElement.scrollWidth <= innerWidth'),true);
    assert.equal(await js('document.querySelector(".sign-tile img").decode().then(()=>true)'),true);
    await wait(320);
    const metrics = await js(`new Promise(resolve=>{
      const times=[];let start;
      function tick(t){start??=t;times.push(t);if(t-start<950)requestAnimationFrame(tick);else resolve({lcpMs:Math.round(window.lcp),fps:Math.round((times.length-1)*1000/(t-start))});}
      requestAnimationFrame(tick);
    })`);
    console.log(width,metrics);
    const image = await call('Page.captureScreenshot',{format:'png'});
    await writeFile('docs/screenshots/'+width+'.png',Buffer.from(image.data,'base64'));
  }
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.equal(await js('getComputedStyle(document.querySelector(".orbits")).animationName'),'none');
  const expectedHashes = signs.map(sign => '#sign/' + sign.id);
  assert.deepEqual(await js('[...document.querySelectorAll(".sign-index a")].map(link=>link.hash)'),expectedHashes);
  assert.deepEqual(await js('[...document.querySelectorAll(".sign-tile")].map(link=>link.hash)'),expectedHashes);
  for (const element of ['Earth','Water','Air','Fire']) {
    await js(`document.querySelector('.filters [data-element="${element}"]').click()`);
    assert.deepEqual(await js('[...document.querySelectorAll(".sign-tile")].map(link=>link.hash)'),
      signs.filter(sign=>sign.element===element).map(sign=>'#sign/'+sign.id));
  }
  assert.equal(await js('document.querySelectorAll(".sign-tile").length'),3);
  assert.equal(await js('document.querySelector(".element-preview").hidden'),false);
  await js(`document.querySelector('.sign-index a[href="#sign/gemini"]').click()`);
  await wait(100);
  assert.equal(await js('location.hash'),'#sign/gemini');
  for (const sign of signs) {
    assert.equal(await js(`new Promise(resolve=>{addEventListener('hashchange',()=>resolve(document.querySelector('.dossier h3').textContent.includes('${sign.name}')),{once:true});location.hash='#sign/${sign.id}';})`),true);
  }
  await js('document.querySelector(".star").click()');
  assert.equal(await js('document.querySelector(".star[aria-pressed=true]").ariaLabel === document.querySelector(".star-label").textContent'),true);
  await js('document.querySelector("#language").value="vi";document.querySelector("#language").dispatchEvent(new Event("change"));');
  assert.equal(await js('document.documentElement.lang'),'vi');
  assert.equal(await js('document.querySelector(".dossier h3").textContent.includes("Song Ngư")'),true);
  await js('document.querySelector("#tools input").value="2000-02-29";document.querySelector("#tools input").dispatchEvent(new Event("input"));');
  assert.equal(await js('document.querySelector("output a").hash'),'#sign/pisces');
  await js('document.querySelector("#tools select").value="taurus";document.querySelector("#tools select").dispatchEvent(new Event("change"));');
  assert.equal(await js('document.querySelector(".connection").textContent.includes("♉")'),true);
  await call('Page.reload');
  for (let attempt=0;attempt<50;attempt++) {
    if (await js('document.querySelector(".dossier h3")?.textContent.includes("Song Ngư")')) break;
    await wait(80);
  }
  assert.equal(await js('document.querySelector(".dossier h3")?.textContent.includes("Song Ngư")'),true);
  assert.equal(await js('document.querySelector("#language").value'),'vi');
  await js('document.querySelector(".wheel-open").click()');
  assert.equal(await js('document.querySelector(".wheel-dialog").open'),true);
  await js('document.querySelector(".wheel-sign").focus()');
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await wait(100);
  assert.equal(await js('location.hash'),'#sign/aries');
  assert.equal(await js('document.querySelector(".wheel-dialog").open'),false);
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await js('document.querySelector(".dossier").scrollIntoView()');
  const detail = await call('Page.captureScreenshot',{format:'png'});
  await writeFile('docs/screenshots/sign-detail.png',Buffer.from(detail.data,'base64'));
  assert.deepEqual(errors,[]);
  console.log('All route, chart, art, filter, date, locale, compatibility and reduced-motion checks passed.');
} finally {clearTimeout(guard);writer.end();browser.kill();}
