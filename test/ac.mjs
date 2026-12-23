// Sinama icin sahneyi Chrome'da acar: const {p,kapat}=await ac({boy,kalite,dil,intel,kapi,canli,ek}). ek: ek Chrome secenekleri. canli: sayfa kullanicidaki gibi kendi donuyor
import puppeteer from 'puppeteer-core';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';
export const BU=path.dirname(fileURLToPath(import.meta.url)),KOK=path.resolve(BU,'..');
export async function ac({boy='1280x800',kalite=1,dil='tr',intel=false,kapi=8791,canli=false,ek=[]}={}){
  const [G,Y]=boy.split('x').map(Number),sv=spawn(process.execPath,[path.join(KOK,'araclar/sunucu.mjs'),String(kapi)],{stdio:['ignore','pipe','inherit']});const url=await new Promise(r=>sv.stdout.on('data',d=>{const m=String(d).match(/http:\S+/);if(m)r(m[0]);}));
  const YOL=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome'].find(fs.existsSync),lin=process.platform==='linux';
  const t=await puppeteer.launch({executablePath:YOL,headless:true,args:[...(lin?['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--use-angle=d3d11',intel?'--force_low_power_gpu':'--force_high_performance_gpu']),'--enable-gpu','--ignore-gpu-blocklist','--mute-audio',`--window-size=${G},${Y}`,...ek],defaultViewport:{width:G,height:Y,deviceScaleFactor:1},protocolTimeout:600000});
  const p=await t.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto(`${url}?test${canli?'':'&dur&olcek=1'}&kalite=${kalite}&dil=${dil}`,{waitUntil:'domcontentloaded'});await p.waitForFunction('window.TROYA?.hazir||window.HATA',{timeout:400000});await p.evaluate("document.getElementById('yukle')?.remove()");await p.evaluate('TROYA.inceBekle()');
  return {p,kapat:async()=>{await t.close();sv.kill();}};
}
