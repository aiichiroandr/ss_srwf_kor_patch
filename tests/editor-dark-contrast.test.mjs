// The buttons of the save step and the editor's notice in the graphite theme,
// measured in a real browser on the page's own markup and style sheets.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

test('graphite: what is written on the buttons can be read',{skip:!process.env.SRWF_EDITOR_PLAYWRIGHT},async()=>{
 const {createRequire}=await import('node:module'),{chromium}=createRequire(import.meta.url)(process.env.SRWF_EDITOR_PLAYWRIGHT);
 const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8'),html=await read('index.html');
 const sheets=await Promise.all([...html.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(([,path])=>read(path)));
 const browser=await chromium.launch({headless:true,...process.env.SRWF_EDITOR_BROWSER?{executablePath:process.env.SRWF_EDITOR_BROWSER}:{}});
 try{
  const page=await browser.newPage();
  await page.setContent(html.replace(/<script[\s\S]*?<\/script>|<link rel="stylesheet"[^>]*>|<meta\s+http-equiv[^>]*>/g,'').replace('</head>',()=>`<style>${sheets.join('\n')}\n*{transition:none!important}</style></head>`));
  assert.ok(await page.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--blue')),'the style sheets are in use');
  const measured=await page.evaluate(()=>{
   const $=id=>document.getElementById(id),error=$('editorError'),close=document.createElement('button');close.id='close';close.className='editor-error-close';error.append(close);error.hidden=false;
   // The page moves the downloads there when it starts.
   $('workflowSaveRegion').append($('editorDownloadActions'));
   const numbers=color=>{const [r,g,b,a=1]=color.match(/[\d.]+/g).map(Number);return [r,g,b,a];};
   const light=color=>color.slice(0,3).map(value=>value/255).map(value=>value<=.03928?value/12.92:((value+.055)/1.055)**2.4).reduce((sum,value,i)=>sum+value*[.2126,.7152,.0722][i],0);
   const ground=element=>{const layers=[];for(let node=element;node;node=node.parentElement){const color=numbers(getComputedStyle(node).backgroundColor);layers.unshift(color);if(color[3]===1)break;}
    return layers.reduce((below,[r,g,b,a])=>[r,g,b].map((value,i)=>value*a+below[i]*(1-a)),[255,255,255]);};
   const contrast=element=>{const [low,high]=[light(numbers(getComputedStyle(element).color)),light(ground(element))].sort((a,b)=>a-b);return (high+.05)/(low+.05);};
   document.documentElement.dataset.srwfTheme='graphite';const result={};
   for(const [view,region,host,ids] of [['save','workflowSaveRegion','workflowSaveFeedback',['close','workflowSaveButton','workflowFolderSave','editorDownloadCueLink']],['editor','editorRegion','editorFeedback',['close','editorExportButton']]]){
    document.body.dataset.view=view;$(region).hidden=false;$(host).append(error);
    for(const id of ids){$(id).disabled=false;$(id).hidden=false;result[`${view} ${id}`]=contrast($(id));}
   }
   return result;
  });
  assert.equal(Object.keys(measured).length,6);
  for(const [name,contrast] of Object.entries(measured))assert.ok(contrast>=4.5,`${name}: ${contrast.toFixed(2)}`);
 }finally{await browser.close();}
});
