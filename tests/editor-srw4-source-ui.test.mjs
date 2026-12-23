import test from 'node:test';
import assert from 'node:assert/strict';
import {installFakeDom} from './helpers/fake-dom.mjs';
import {createSrw4SourcePanel} from '../assets/editor-srw4-source-ui.mjs';

const document=installFakeDom();
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
test('Nightly Fourth guidance follows F linking in either order without reading the cartridge again',async()=>{
 for(const first of ['solo','linked']){
  let mode=first, reads=0;
  const root=document.createElement('section');
  const panel=createSrw4SourcePanel(root,{
   canConnect:()=>true,nightly:()=>mode,
   connect:async()=>{reads++;return {identity:{sha256:'a'.repeat(64)},assets:[],addedUnitCount:7,beamApplied:true,
    aliceHint:'ALICE 동승 OFF'};},
  });
  const status=root.querySelector('#srw4SourceStatus');
  const notes=()=>root.querySelectorAll('.srw4-source-note').filter(n=>!n.hidden).map(n=>n.textContent).join(' ');
  const input=root.querySelector('input[type="file"]');
  input.files=[{name:'rev1.zip'}];input.dispatchEvent({type:'change',target:input});await wait();
  for(mode of [first,'linked','solo','linked']){
   panel.refresh();
   assert.equal(root.querySelector('#srw4SourceOpen').textContent,'연결 해제');
   if(mode==='linked'){
    assert.match(status.textContent,/ALICE 동승 ON/);
    assert.doesNotMatch(status.textContent,/ALICE 동승 OFF/);
    assert.match(notes(),/슈퍼계·리얼계.*기존 인터미션 일반 저장.*5대를 한 번만.*하나라도.*추가 지급되지.*다시 일반 저장/);
   }else{
    assert.match(status.textContent,/ALICE 동승 OFF/);
    assert.match(notes(),/완결편 새 게임/);
    assert.doesNotMatch(notes(),/기존 인터미션|슈퍼계/);
   }
  }
  assert.equal(reads,1);
 }
});

test('an installed solo image previews linked ALICE and a pre-grant build does not promise existing-save grants',()=>{
 let mode='solo',crew=true;
 const root=document.createElement('section');
 const panel=createSrw4SourcePanel(root,{canConnect:()=>true,nightly:()=>mode,linkedAlice:()=>crew});
 const badge=root.querySelector('#srw4InstalledStatus');
 panel.reset({aliceEnabled:false});
 assert.equal(root.querySelector('#srw4SourceOpen').textContent,'제4차 원본 대조');
 assert.match(root.querySelector('#srw4SourceStatus').textContent,/원본을 다시 선택하지 않아도/);
 mode='linked';panel.refresh();
 assert.match(badge.textContent,/F 연동 저장 시 ALICE 동승 ON/);
 crew=false;panel.refresh();
 assert.match(badge.textContent,/ALICE 동승 OFF/);
 crew=true;mode='solo';panel.refresh();
 assert.match(badge.textContent,/ALICE 동승 OFF/);
 mode='legacy-linked';panel.reset({aliceEnabled:true});
 const notes=root.querySelectorAll('.srw4-source-note').filter(n=>!n.hidden).map(n=>n.textContent).join(' ');
 assert.match(notes,/지급하지 않습니다.*최신 v0\.4로 옮기기/);
 assert.doesNotMatch(notes,/한 번만|다시 일반 저장/);
});

test('the Fourth panel uses the editor palette in both light and dark themes',async()=>{
 const {readFile}=await import('node:fs/promises');
 const css=await readFile(new URL('../assets/editor-runtime.css',import.meta.url),'utf8');
 assert.match(css,/\.srw4-source-installed\s*\{[^}]*color:\s*var\(--ed-text\)/);
 assert.match(css,/\.srw4-source-note\s*\{[^}]*color:\s*var\(--ed-muted\)/);
});

test('an unsupported editor mode explains fourth-game availability before selecting a file',async()=>{
 const root=document.createElement('section');
 let unavailable='안정판에서 제4차 Rev 1 ZIP을 선택하세요.';
 let connected=0;
 const panel=createSrw4SourcePanel(root,{
  canConnect:()=>true,
  unavailableReason:()=>unavailable,
  connect:async()=>{connected++;return null;},
 });
 const button=root.querySelector('#srw4SourceOpen');
 const hint=root.querySelector('#srw4SourceAvailability');
 const status=root.querySelector('#srw4SourceStatus');
 const file=root.querySelector('input[type="file"]');
 assert.equal(button.disabled,true);
 assert.equal(hint.hidden,false);
 assert.equal(hint.textContent,unavailable);
 assert.equal(status.hidden,true);
 file.files=[{name:'fixture.zip'}];file.dispatchEvent({type:'change',target:file});await wait();
 assert.equal(connected,0);
 unavailable=null;
 panel.refresh();
 assert.equal(button.disabled,false);
 assert.equal(hint.hidden,true);
 assert.equal(status.hidden,false);
 file.dispatchEvent({type:'change',target:file});await wait();
 assert.equal(connected,1);
});
test('linked fourth-game source shows only its icon cards and keeps disconnect and undo available',async()=>{
 const root=document.createElement('section');document.body.append(root);
 const assets=['s-gundam','exs-gundam','sirbine','zwauss','blood-temple','s-gcruiser','exs-gcruiser'].map((key,i)=>({key,unitId:i+1,iconId:i,pictureId:i,available:false}));
 const report={identity:{title:'제4차 Rev 1',sha256:'a'.repeat(64)},addedUnitCount:7,assets,units:[{unitId:1,hp:1234}],palettes:[]};
 let fail=false,connected=null,undoCount=0;
 const ui=createSrw4SourcePanel(root,{canConnect:()=>true,canUndo:()=>true,connect:async file=>{if(fail)throw Error('확인 실패');connected=file;return file?report:null;},undo:async()=>{undoCount++;return null;}});
 const input=root.querySelector('input[type="file"]');input.files=[{name:'fixture.sfc'}];input.dispatchEvent({type:'change',target:input});await wait();
 assert.equal(connected.name,'fixture.sfc');assert.equal(root.querySelectorAll('.srw4-source-asset').length,7);
 const action=root.querySelector('#srw4SourceOpen');
 assert.equal(action.textContent,'연결 해제');
 assert.equal(root.querySelectorAll('button').some(button=>button.textContent==='제4차 ROM 연동'),false);
 assert.equal(root.querySelector('table'),null);assert.equal(root.querySelector('input[type="search"]'),null);
 assert.match(root.querySelector('[role="status"]').textContent,/7형태 추가/);
 fail=true;input.files=[{name:'bad.sfc'}];input.dispatchEvent({type:'change',target:input});await wait();
 assert.match(root.querySelector('[role="status"]').textContent,/확인 실패/);assert.equal(root.querySelectorAll('.srw4-source-asset').length,7);
 root.querySelectorAll('button').find(button=>button.textContent==='가져오기 취소').click();await wait();assert.equal(undoCount,1);assert.equal(root.querySelector('.srw4-source-results').hidden,true);
 fail=false;
 input.files=[{name:'fixture.sfc'}];input.dispatchEvent({type:'change',target:input});await wait();
 action.click();await wait();
 assert.equal(connected,null);
 assert.equal(action.textContent,'제4차 ROM 연동');
 ui.reset();assert.equal(root.querySelector('.srw4-source-results').hidden,true);
});

test('an old cartridge picker cannot connect to a replacement BIN, even after a new picker opens',async()=>{
 const root=document.createElement('section'),calls=[];
 let busy=false;
 const ui=createSrw4SourcePanel(root,{canConnect:()=>!busy,nightly:()=>'linked',
  connect:async source=>{calls.push(source.name);return {identity:{sha256:'a'.repeat(64)},assets:[]};}});
 const action=root.querySelector('#srw4SourceOpen');
 const choose=(input,name)=>{
  input.files=[{name}];input.value=name;
  input.dispatchEvent({type:'change',target:input});
 };
 action.click();
 const old=root.querySelector('input[type="file"]');
 ui.reset({aliceEnabled:true});
 action.click();
 const current=root.querySelector('input[type="file"]');
 choose(old,'old.zip');await wait();
 assert.deepEqual(calls,[]);
 assert.equal(action.textContent,'제4차 원본 대조');
 busy=true;choose(current,'new.zip');await wait();
 assert.equal(current.value,'','a busy editor must allow picking the same file again');
 assert.deepEqual(calls,[]);
 busy=false;action.click();choose(current,'new.zip');await wait();
 assert.deepEqual(calls,['new.zip']);
 assert.equal(action.textContent,'연결 해제');
});

test('late cartridge validation cannot overwrite a new session or hide its progress',async()=>{
 for(const outcome of ['resolve','reject']){
  const root=document.createElement('section'),jobs=[];
  const ui=createSrw4SourcePanel(root,{canConnect:()=>true,nightly:()=>'linked',
   connect:()=>new Promise((resolve,reject)=>jobs.push({resolve,reject}))});
  const start=()=>{
   const input=root.querySelector('input[type="file"]');
   input.files=[{name:'core.zip'}];input.dispatchEvent({type:'change',target:input});
  };
  start();ui.reset();start();
  assert.equal(jobs.length,2);
  const report={identity:{sha256:'a'.repeat(64)},assets:[]};
  jobs[0][outcome](outcome==='resolve'?report:new DOMException('cancelled','AbortError'));
  await wait();
  assert.equal(root.querySelector('progress').hidden,false);
  assert.equal(root.querySelector('#srw4SourceOpen').disabled,true);
  assert.equal(root.querySelector('.srw4-source-results').hidden,true);
  assert.match(root.querySelector('#srw4SourceStatus').textContent,/읽고/);
  jobs[1].resolve(report);await wait();
  assert.equal(root.querySelector('progress').hidden,true);
  assert.equal(root.querySelector('#srw4SourceOpen').textContent,'연결 해제');
 }
});

test('source progress stays indeterminate during reading and verification, then clears on success or failure',async()=>{
 const root=document.createElement('section');document.body.append(root);
 let complete,reject;
 const ui=createSrw4SourcePanel(root,{canConnect:()=>true,canUndo:()=>false,connect:()=>new Promise((resolve,fail)=>{complete=resolve;reject=fail;})});
 const file=root.querySelector('input[type="file"]'),bar=root.querySelector('progress'),status=root.querySelector('[role="status"]');
 file.files=[{name:'fixture.sfc'}];file.dispatchEvent({type:'change',target:file});
 assert.equal(bar.hidden,false);assert.equal(bar.hasAttribute('value'),false);assert.match(status.textContent,/읽고/);
 ui.progress({phase:'srw4-source',processed:0,total:1});assert.match(status.textContent,/검증/);
 ui.progress({phase:'srw4-icon-scan',indeterminate:true});assert.match(status.textContent,/아이콘/);assert.equal(bar.hasAttribute('value'),false);
 ui.progress({phase:'srw4-target-check',indeterminate:true});assert.match(status.textContent,/저장 공간/);assert.equal(bar.hasAttribute('value'),false);
 complete({identity:{title:'제4차 Rev 1',sha256:'a'.repeat(64)},addedUnitCount:0,assets:[],palettes:[]});await wait();
 assert.equal(bar.hidden,true);assert.match(status.textContent,/0형태 추가/);
 file.files=[{name:'invalid.sfc'}];file.dispatchEvent({type:'change',target:file});assert.equal(bar.hidden,false);
 reject(Error('원본 확인 실패'));await wait();assert.equal(bar.hidden,true);assert.match(status.textContent,/원본 확인 실패/);
});

test('source panel publishes both game timings and the connected same-game save path',()=>{
 const root=document.createElement('section');document.body.append(root);
 createSrw4SourcePanel(root,{canConnect:()=>true,canUndo:()=>false});
 const guidance=root.querySelectorAll('.srw4-source-note').map(node=>node.textContent).join(' ');
 assert.match(root.querySelector('h3').textContent,/F\/F완결편/);
 assert.match(guidance,/슈퍼계·리얼계/);assert.match(guidance,/1화 클리어 뒤 첫 인터미션/);
 assert.match(guidance,/세이브 인계 없는 새 게임의 시작 인터미션/);
 assert.match(guidance,/두 G크루저는 독립 추가 기체가 아닌 변형/);
 assert.match(guidance,/전용 서브파일럿만 등록/);
 assert.match(guidance,/검증된 Rev1 연결 후 세이브 에디터/);assert.match(guidance,/같은 게임 세이브/);assert.match(guidance,/기체 → ＋ 기체 추가/);
 assert.match(guidance,/수정한 BIN\/CUE와 세이브를 함께 저장/);
 assert.doesNotMatch(guidance,/F 본편과 기존 세이브의 기체 지급은 별도 편집/);
});

test('only an authenticated installation shows a badge, and ALICE is separate from source connection',()=>{
 const root=document.createElement('section');document.body.append(root);
 const panel=createSrw4SourcePanel(root,{canConnect:()=>true,canUndo:()=>false});
 const badge=root.querySelector('.srw4-source-installed'),source=root.querySelector('[role="status"]');
 assert.equal(badge.hidden,true);
 panel.reset({aliceEnabled:false});
 assert.equal(badge.hidden,false);
 assert.match(badge.textContent,/4차 기체 확장 적용됨.*ALICE 동승 OFF/);
 assert.match(source.textContent,/원본.*검증하면/);
 assert.equal(root.querySelector('#srw4SourceOpen').textContent,'제4차 ROM 연동');
 panel.reset({aliceEnabled:true});
 assert.match(badge.textContent,/ALICE 동승 ON/);
 panel.reset({aliceEnabled:'true'});
 assert.equal(badge.hidden,true);
 panel.reset();
 assert.equal(badge.textContent,'');
});
