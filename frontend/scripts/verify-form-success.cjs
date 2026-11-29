/* Local UI regression only: API responses are mocked; no submissions leave this browser. */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3146';
assert(['127.0.0.1', 'localhost'].includes(new URL(base).hostname), 'Local server required');
const before = process.env.PHASE === 'before';
const reduced = process.env.REDUCED_MOTION === '1';
const out = `RESPONSIVE_QA/FORM_SUCCESS_20261129/${before ? 'before' : reduced ? 'reduced-motion' : 'after'}`;
fs.mkdirSync(out, { recursive: true });
const devices = [
  ['narrow',320,568],['fold',344,882],['galaxy-s8',360,740],['iphone-se',375,667],
  ['iphone-12',390,844],['pixel-3',393,786],['pixel-7-s20',412,915],['iphone-xr',414,896],
  ['iphone-14',430,932],['duo',540,720],['ipad-mini',768,1024],['ipad-air',820,1180],
  ['ipad-pro',1024,1366],['mini-landscape',1024,768],['air-landscape',1180,820],
  ['pro-landscape',1366,1024],['desktop-small',1280,800],['desktop',1440,900],['desktop-wide',1920,1080],
  ['break-767',767,1024],['break-769',769,1024],['break-1023',1023,1366],['break-1025',1025,1366]
];
(async () => {
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', process.env.TEST_SERVER_MODE || 'start', '--hostname', '127.0.0.1', '--port', '3146'], {stdio:'ignore',env:process.env});
  for(let i=0;i<100;i++){try{if((await fetch(base+'/contact')).ok)break;}catch{}await new Promise(r=>setTimeout(r,300));}
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  const rows = [], failures = [];
  try {
    for (const [name,width,height] of before ? devices.filter(d=>['iphone-se','ipad-mini','ipad-pro','desktop'].includes(d[0])) : reduced ? devices.filter(d=>['iphone-se','ipad-pro','desktop'].includes(d[0])) : devices) {
      const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:width<768?2:1,isMobile:width<1280,hasTouch:width<1280,reducedMotion:reduced?'reduce':'no-preference'});
      await context.addCookies([{name:'omoikane_cookie_consent',value:'v1-essential',url:base}]);
      let submissions = 0;
      await context.route('**/*', r => {
        const u = new URL(r.request().url());
        if (r.request().method() === 'POST' && ['/api/contact','/api/careers/apply'].includes(u.pathname)) {
          submissions++;
          return r.fulfill({status:201,contentType:'application/json',body:'{"message":"Local visual test only"}'});
        }
        if (!['127.0.0.1','localhost'].includes(u.hostname) || !['GET','HEAD'].includes(r.request().method())) return r.abort();
        return r.continue();
      });
      const page = await context.newPage();
      for (const route of ['contact','apply']) {
        try {
          await page.goto(`${base}/${route}${route==='apply'?'?dept=software&role=frontend-engineer':''}`);
          await page.evaluate(()=>document.fonts.ready);
          const prefix = route==='contact'?'cf':'af';
          await page.locator(`#${prefix}-name`).fill('Local UI Fixture');
          await page.locator(`#${prefix}-email`).fill('visual-fixture@example.invalid');
          await page.locator(`#${prefix}-message`).fill('Local mocked visual regression test. No real submission.');
          if(route==='apply') await page.locator('#af-cv').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nLocal UI fixture')});
          await page.getByRole('button',{name:/SUBMIT/i}).click();
          await page.getByText(route==='contact'?'MESSAGE RECEIVED':'APPLICATION RECEIVED',{exact:true}).waitFor();
          await page.waitForTimeout(1100);
          await page.evaluate(async()=>{
            const v=document.querySelector('main video');
            if(v.readyState<1) await Promise.race([new Promise(r=>v.addEventListener('loadedmetadata',r,{once:true})),new Promise(r=>setTimeout(r,3000))]);
            v.pause();v.currentTime=Math.min(1,v.duration||1);
          });
          await page.waitForTimeout(120);
          const geometry = await page.evaluate(()=>{
            const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
            const v=document.querySelector('main video'), h=document.querySelector('header');
            const ancestors=[];for(let p=v.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/hidden|clip|auto|scroll/.test(s.overflowY))ancestors.push(rect(p));}
            const video=rect(v),header=rect(h);
            return {scrollY,video,natural:[v.videoWidth,v.videoHeight],header,headerOpacity:getComputedStyle(h).opacity,
              clipped:ancestors.some(r=>video.y<r.y-1||video.bottom>r.bottom+1),
              overlap:header.bottom>video.y+1,overflow:document.documentElement.scrollWidth>innerWidth,
              focus:document.activeElement===v.closest('[aria-live]')};
          });
          await page.screenshot({path:`${out}/${route}-${name}.jpg`,type:'jpeg',quality:70,scale:'css'});
          rows.push({route,device:name,width,height,...geometry});
          if(!before){
            assert(!geometry.clipped,'Video clipped by ancestor');assert(!geometry.overlap,'Video overlaps header');
            assert(geometry.header.y>=-1&&Number(geometry.headerOpacity)>.99,'Header hidden');assert(!geometry.overflow,'Page overflow');
            assert(geometry.focus,'Success focus missing');
            assert(geometry.natural[0]>0,'Video metadata did not load');
            if(reduced) assert(await page.locator('main video').evaluate(v=>!v.autoplay&&!v.loop),'Reduced motion autoplay enabled');
            if(!reduced&&['iphone-se','ipad-pro','desktop'].includes(name)) {
              await page.addScriptTag({path:require.resolve(process.env.AXE_MODULE||'axe-core/axe.min.js')});
              const axe=await page.evaluate(()=>axe.run(document.querySelector('main')));
              assert.deepEqual(axe.violations.map(v=>v.id),[],'Success accessibility violations');
            }
            const menu=page.getByRole('button',{name:'Menu',exact:true});
            if(await menu.isVisible()) {await menu.click();await page.getByRole('navigation',{name:'Mobile navigation'}).waitFor();await page.keyboard.press('Escape');}
            if(['iphone-se','ipad-mini','ipad-air','ipad-pro'].includes(name)) {
              await page.setViewportSize({width:height,height:width});
              await page.waitForTimeout(400);
              assert(await page.getByText(route==='contact'?'MESSAGE RECEIVED':'APPLICATION RECEIVED',{exact:true}).isVisible(),'Success lost on rotation');
              const rotated=await page.locator('main video').boundingBox();
              const rotatedHeader=await page.locator('header').boundingBox();
              assert(rotated.y>=rotatedHeader.y+rotatedHeader.height-1,'Video overlaps header after rotation');
              await page.screenshot({path:`${out}/${route}-${name}-rotated.jpg`,type:'jpeg',quality:70,scale:'css'});
            }
          }
        }catch(e){failures.push({route,device:name,error:e.message});}
      }
      assert(submissions===2,`Expected two mocked submissions at ${name}, got ${submissions}`);
      await context.close();
      console.log('Checked',name);
    }
  } finally {await browser.close();server.kill();fs.writeFileSync(`${out}/measurements.json`,JSON.stringify({mocked:true,rows,failures},null,2));}
  console.log(JSON.stringify({cases:rows.length,failures}));if(failures.length)process.exitCode=1;
})();
