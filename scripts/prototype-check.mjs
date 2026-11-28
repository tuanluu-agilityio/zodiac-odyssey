import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const executable = process.argv[2];
assert.ok(executable, 'Pass the path to a Chromium executable or headless shell');
const origin = new URL(process.env.ZODIAC_TEST_URL || 'http://127.0.0.1:4173/');
const output = resolve(process.env.ZODIAC_REVIEW_DIR || 'docs/prototype-review');
const issues = [];
const notices = new Set();
const viewports = [[1440,900],[768,1024],[390,844]];
const measurements = [];
const browser = spawn(executable, [
  '--remote-debugging-pipe', '--no-sandbox', '--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'
], {stdio:['ignore','ignore','inherit','pipe','pipe'],windowsHide:true});

const pending = new Map();
let nextId = 0;
let sessionId;
const guard = setTimeout(() => {
  browser.kill();
  console.error('Prototype verification timed out');
  process.exit(1);
},240000);
function rejectPending(reason) {
  for (const item of pending.values()) item.reject(reason);
  pending.clear();
}
browser.on('error', rejectPending);
browser.on('exit', code => rejectPending(new Error('Browser exited with code '+code)));
browser.stdio[3].on('error', rejectPending);
let remaining = '';
browser.stdio[4].setEncoding('utf8');
browser.stdio[4].on('data', chunk => {
  remaining += chunk;
  const messages = remaining.split('\0');
  remaining = messages.pop();
  for (const text of messages) {
    const {id,result,error,method,params} = JSON.parse(text);
    if (id) {
      const request = pending.get(id);
      pending.delete(id);
      if (error) request.reject(new Error(error.message));
      else request.resolve(result);
    } else if (method === 'Runtime.exceptionThrown') {
      issues.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    } else if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
      issues.push(params.args.map(arg => arg.value || arg.description).join(' '));
    } else if (method === 'Network.responseReceived' && params.response.status >= 400) {
      const url = new URL(params.response.url);
      if (url.origin === origin.origin) issues.push(params.response.status+' '+url.pathname);
      else notices.add(url.host+' '+params.response.status);
    } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      if (params.entry.url && !params.entry.url.startsWith(origin.origin)) notices.add(params.entry.text);
      else issues.push(params.entry.text);
    }
  }
});
function call(method, params = {}, target = sessionId) {
  const id = ++nextId;
  return new Promise((resolve,reject) => {
    pending.set(id,{resolve,reject});
    browser.stdio[3].write(JSON.stringify({id,method,params,sessionId:target})+'\0');
  });
}
async function evaluate(expression) {
  const result = await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  assert.ok(!result.exceptionDetails,result.exceptionDetails?.exception?.description);
  return result.result.value;
}
async function until(expression, description) {
  const deadline = Date.now()+22000;
  do {
    if (await evaluate(expression)) return;
    await delay(100);
  } while (Date.now()<deadline);
  throw new Error(description);
}
async function capture(filename) {
  const {data} = await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  await writeFile(resolve(output,filename+'.png'),Buffer.from(data,'base64'));
}
async function enter() {
  for (const type of ['keyDown','keyUp']) {
    await call('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:type==='keyDown' ? '\r' : ''});
  }
}
// This probe observes real renderer calls and simulates an unavailable context on demand.
function installProbe(disableGL) {
  window.sceneReport = {draws:0,lcp:0,context:null};
  new PerformanceObserver(list => {
    window.sceneReport.lcp = list.getEntries().at(-1).startTime;
  }).observe({type:'largest-contentful-paint',buffered:true});
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(kind,...args) {
    const gl = /webgl/.test(kind);
    if (disableGL && gl) return null;
    const context = original.call(this,kind,...args);
    if (context && gl && !window.sceneReport.context) {
      window.sceneReport.context = context;
      for (const method of ['drawArrays','drawElements']) {
        const draw = context[method].bind(context);
        context[method] = (...vertices) => {
          window.sceneReport.draws++;
          return draw(...vertices);
        };
      }
    }
    return context;
  };
}
async function load(url) {
  // A hash-only navigation retains the old document and renderer.
  await call('Page.navigate',{url:'about:blank'});
  await until('location.href === "about:blank"', 'Could not reset the page');
  await call('Page.navigate',{url:url.href});
  await until('document.readyState !== "loading" && document.querySelectorAll(".wheel-sign").length === 12',
    'The twelve wheel links did not mount');
}
async function checkOverflow(label) {
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'),true,label+' overflow');
}
async function measure(width) {
  const sample = await evaluate(`new Promise(resolve => {
    const intervals = [];
    let start;
    let previous;
    function sample(now) {
      start ??= now;
      if (previous !== undefined) intervals.push(now-previous);
      previous=now;
      if (now-start<1600) return requestAnimationFrame(sample);
      intervals.sort((a,b)=>a-b);
      const context = sceneReport.context;
      const rendererInfo = context?.getExtension('WEBGL_debug_renderer_info');
      resolve({
        lcpMs:Math.round(sceneReport.lcp),
        fps:Math.round(intervals.length*1000/(now-start)),
        p95FrameMs:Math.round(intervals[Math.floor(intervals.length*.95)]),
        webgl:rendererInfo ? context.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL) : context?.getParameter(context.RENDERER)
      });
    }
    requestAnimationFrame(sample);
  })`);
  measurements.push({width,...sample});
  console.log('Hero viewport',width,sample);
}
async function verifyLeo(locale) {
  const title = locale === 'vi' ? 'Sư Tử' : 'Leo';
  await until(`location.hash === '#sign/leo' && document.querySelector('.dossier h3')?.textContent.includes('${title}')`,
    'Leo view did not render in '+locale);
  const content = await evaluate('document.querySelector(".dossier").textContent.toLowerCase()');
  for (const term of (locale === 'vi' ? ['nemea','regulus','mặt trời'] : ['neme','regulus','sun'])) {
    assert.ok(content.includes(term),'Missing Leo content for '+term);
  }
  assert.equal(await evaluate('document.querySelectorAll(".dossier [data-star]").length >= 5'),true);
  await evaluate('document.querySelector(".dossier [data-star]").focus({preventScroll:true})');
  await enter();
  const selected = await evaluate('document.querySelector(".dossier [data-star][aria-pressed=true]")?.getAttribute("aria-label")');
  assert.ok(selected);
  assert.ok((await evaluate('document.querySelector(".dossier .star-label").textContent')).includes(selected));
  await checkOverflow('Leo '+locale);
}
try {
  await mkdir(output,{recursive:true});
  const version = (await call('Browser.getVersion')).product;
  const {targetId} = await call('Target.createTarget',{url:'about:blank'});
  ({sessionId} = await call('Target.attachToTarget',{targetId,flatten:true}));
  for (const method of ['Runtime.enable','Page.enable','Network.enable','Log.enable']) await call(method);
  const probe = await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+installProbe.toString()+')(false)'});
  for (const [width,height] of viewports) {
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
    await load(origin);
    await evaluate('document.querySelector(".dreamscape img").decode()');
    assert.equal(await evaluate('sceneReport.draws'),0,'The closed wheel used GPU resources');
    await checkOverflow('Hero '+width);
    await measure(width);
    await capture('hero-'+width);
    await evaluate('document.querySelector(".wheel-open").focus()');
    await enter();
    await until('window.sceneReport?.draws > 0','The instrument did not draw WebGL geometry after opening');
    assert.equal(await evaluate('document.querySelector(".wheel-dialog").open'),true);
    await checkOverflow('Open wheel '+width);
    if (width === 1440) await capture('wheel-1440');
    const leoLink = 'document.querySelector(\'.wheel-sign[href="#sign/leo"]\')';
    const point = await evaluate(`(() => {
      const link=${leoLink};
      link.scrollIntoView({behavior:'instant',block:'center'});
      const rect=link.getBoundingClientRect();
      return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
    })()`);
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
    await until('document.querySelector(".wheel-caption")?.textContent.includes("Leo")',
      'Wheel hit target or hover caption did not identify Leo');
    await evaluate(leoLink+'.focus()');
    await enter();
    await verifyLeo('en');
    await evaluate('document.activeElement.blur(); document.querySelector(".dossier").scrollIntoView({behavior:"instant"})');
    await delay(900);
    await capture('leo-'+width);
  }
  await evaluate('const language=document.querySelector("#language");language.value="vi";language.dispatchEvent(new Event("change"));');
  await verifyLeo('vi');
  const leoURL = new URL('#sign/leo',origin);
  await load(leoURL);
  await verifyLeo('vi');
  assert.equal(await evaluate('document.documentElement.lang'),'vi');
  await evaluate('document.activeElement.blur(); document.querySelector(".dossier").scrollIntoView({behavior:"instant"})');
  await delay(400);
  await capture('leo-vi-390');
  await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:probe.identifier});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+installProbe.toString()+')(true)'});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await load(origin);
  await until('window.sceneReport && !window.sceneReport.context && location.hash === ""','Fallback did not initialize');
  assert.equal(await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'),true);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".orbits")).animationName'),'none');
  await evaluate('document.querySelector(".wheel-open").focus()');
  await enter();
  const escape = {key:'Escape',code:'Escape',windowsVirtualKeyCode:27};
  await call('Input.dispatchKeyEvent',{type:'keyDown',...escape});
  await call('Input.dispatchKeyEvent',{type:'keyUp',...escape});
  await until('!document.querySelector(".wheel-dialog").open','Escape did not close the star wheel');
  assert.equal(await evaluate('document.activeElement.matches(".wheel-open")'),true);
  await enter();
  assert.ok(await evaluate('document.querySelector(".dial").getBoundingClientRect().width > 0'));
  await capture('fallback-390');
  await evaluate('document.querySelector(\'.wheel-sign[href="#sign/leo"]\').focus()');
  await enter();
  await verifyLeo('vi');
  assert.equal(await evaluate('sceneReport.draws'),0);
  assert.equal(await evaluate('location.href'),leoURL.href);
  assert.deepEqual(issues,[],'Console, resource or runtime errors');
  const report = {browser:version,profile:'Local HTTP, DPR 1, software WebGL via ANGLE SwiftShader, unthrottled CPU/network, ~1.6-second rAF sample. Viewports emulate dimensions, not device speed.',measurements,issues,externalNotices:[...notices]};
  await writeFile(resolve(output,'measurements.json'),JSON.stringify(report,null,2)+'\n');
  console.log('All prototype checks passed.');
} finally {
  clearTimeout(guard);
  browser.stdio[3].end();
  browser.kill();
}

