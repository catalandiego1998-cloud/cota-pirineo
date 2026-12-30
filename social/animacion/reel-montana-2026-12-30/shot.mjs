import { createRequire } from 'module';import { execSync } from 'child_process';const { chromium } = createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.goto('https://cotapirineo.pages.dev/#'+(process.argv[2]||'candanchu')+'',{waitUntil:'load',timeout:60000});await p.waitForTimeout(5000);
await p.evaluate(()=>{for(const e of document.querySelectorAll('*')){if(getComputedStyle(e).position==='fixed')e.style.display='none'}});await p.waitForTimeout(400);await p.screenshot({path:'web-full.png',fullPage:true});console.log(await p.evaluate(()=>[document.title,document.body.scrollHeight]));await b.close();
