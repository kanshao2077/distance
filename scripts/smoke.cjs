const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
 const browser = await chromium.launch({headless:true, ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {})});
 try {
 const page = await browser.newPage({viewport:{width:1792,height:949},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 let release;const gate=new Promise(r=>release=r);
 await page.route('**/distance-pod.glb',async r=>{await gate;await r.continue()});
 await page.goto(process.env.DISTANCE_URL || 'http://127.0.0.1:5173/');
 assert(await page.locator('#enter').isDisabled());release();
 await page.waitForFunction(()=>document.querySelector('#scene').dataset.pods==='V1');
 const shot=name=>page.screenshot({path:path.resolve(__dirname,`../docs/mvp-${name}.png`)});
 await shot('home');
 await page.locator('#enter').click();await page.waitForFunction(()=>document.querySelector('#scene').dataset.console==='local-glb');
 await page.waitForTimeout(1500);await shot('initial');
 await page.keyboard.down('Space');await page.waitForFunction(()=>window.__distanceView().progress>.4);await page.keyboard.up('Space');
 const progress=await page.evaluate(()=>window.__distanceView().progress);await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>window.__distanceView().progress),progress);
 await page.keyboard.press('Escape');await page.locator('#enter').click();assert.equal(await page.evaluate(()=>window.__distanceView().progress),0);
 await page.waitForTimeout(1400);const before=await page.evaluate(()=>window.__distanceView());
 await page.mouse.move(800,450);await page.mouse.down();await page.mouse.move(980,480,{steps:12});await page.mouse.up();await page.waitForTimeout(500);
 assert(Math.abs((await page.evaluate(()=>window.__distanceView())).azimuth-before.azimuth)>.1);
 await page.mouse.wheel(0,500);await page.waitForTimeout(300);assert((await page.evaluate(()=>window.__distanceView())).distance>before.distance);
 await page.mouse.dblclick(800,450);
 await page.keyboard.down('Space');await page.waitForFunction(()=>window.__distanceView().state==='COMPLETE');await shot('complete');await page.keyboard.up('Space');
 await page.locator('#save').waitFor();await shot('record');
 const download=page.waitForEvent('download');await page.locator('#save').click();assert.equal((await download).suggestedFilename(),'DISTANCE-record.png');
 await page.locator('#restart').click();assert.equal(await page.evaluate(()=>window.__distanceView().progress),0);
 await page.locator('#mute').click();assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');await page.locator('#back').click();await page.locator('#enter').waitFor();
 assert.deepEqual(errors,[]);console.log('PASS loading gate, pause, return, reset, orbit, zoom, completion, record, export, restart, mute; no browser errors');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
