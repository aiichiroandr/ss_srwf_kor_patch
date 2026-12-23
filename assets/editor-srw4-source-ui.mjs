import {nightlySrw4IconId} from './editor-srw4-nightly-map.mjs?v=20261113-alicecopies1&h=635f74e8';
import {alicePortrait} from './editor-alice.mjs?v=20261113-alicecopies1&h=5e09df47';
import {decodeMapIcon} from './editor-map-icons.mjs?v=20261113-alicecopies1&h=4c8aee96';
const instructions='제4차 SFC 일본판 Rev 1 원본(SFC/SMC/ZIP)을 검증하면 기본 기체 5대와 변형 2형태를 추가합니다. 기존 기체는 중복 추가하지 않습니다.';
const nightlyLinkedInstructions='제4차 SFC 일본판 Rev 1 원본(SFC/SMC/ZIP)을 선택한 뒤 BIN을 저장하면 기본 기체 5대와 변형 2형태를 쓸 수 있습니다.';
const linkedSaveNote='기존 인터미션 일반 저장을 불러오면 5대를 한 번만 받습니다. 제4차 기체가 하나라도 있으면 추가 지급되지 않습니다. 받은 뒤 게임에서 다시 일반 저장하세요.';
const LABELS = {'s-gundam':'S건담','exs-gundam':'Ex-S건담',sirbine:'서바인',zwauss:'즈와우스','blood-temple':'블러드 템플','s-gcruiser':'S G크루저','exs-gcruiser':'Ex-S G크루저'};
const node = (tag, text, className) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(className)n.className=className; return n; };

// Inline catalogue, not another dialog. Undecoded categories never masquerade
// as imported graphics and a refused replacement keeps the previous catalogue.
export function createSrw4SourcePanel(root, host) {
  let report=null, working=false, lastMode, lastAlice, installedAlice;
  const heading=node('h3','제4차 Rev 1 연동 · F/F완결편 기체 추가');
  const installed=node('p',undefined,'srw4-source-installed');installed.id='srw4InstalledStatus';installed.hidden=true;
  installed.title='불러온 BIN에서 확인한 적용 상태입니다. 아래 제4차 원본 연결 상태와는 별개입니다.';
  const tools=node('div',undefined,'srw4-source-tools');
  const open=node('button','제4차 ROM 연동','record-tool'); open.type='button';open.id='srw4SourceOpen';
  const undo=node('button','가져오기 취소','record-tool');undo.type='button';undo.hidden=true;undo.title='이번 가져오기로 추가된 형태를 함께 제거하고 기존 기체와 개인 편집은 유지합니다.';
  const cancel=node('button','중단','record-tool'); cancel.type='button'; cancel.hidden=true;
  // Each accepted BIN owns its own picker. A delayed native change still
  // targets the previous element, even if the new session opened a picker.
  function createPicker(){
    const input=node('input');input.type='file';input.accept='.sfc,.smc,.zip';input.hidden=true;
    input.addEventListener('change',()=>{
      const source=input.files?.[0];
      input.value='';
      if(input===file&&source)void run(source);
    });
    return input;
  }
  let file=createPicker();
  const status=node('p',instructions);status.setAttribute('role','status');
  status.id='srw4SourceStatus';
  const availability=node('p');availability.id='srw4SourceAvailability';availability.setAttribute('role','status');
  open.setAttribute('aria-describedby',availability.id);
  const progress=node('progress',undefined,'srw4-source-progress');progress.max=1;progress.hidden=true;progress.setAttribute('aria-label','제4차 원본 읽기와 검증 진행 중');progress.setAttribute('aria-describedby',status.id);
  const note=node('p',undefined,'srw4-source-note');
  const stableSaveNote='두 G크루저는 독립 추가 기체가 아닌 변형입니다. ALICE는 동승을 켠 전용 서브파일럿만 등록합니다. 기존 세이브는 검증된 Rev1 연결 후 세이브 에디터에서 같은 게임 세이브를 열고 기체 → ＋ 기체 추가에서 연결된 카탈로그를 고르세요. 수정한 BIN/CUE와 세이브를 함께 저장해 사용하세요.';
  const saveNote=node('p',undefined,'srw4-source-note');
  const results=node('div',undefined,'srw4-source-results');results.hidden=true;
  tools.append(open,undo,cancel,file);root.append(heading,tools,installed,status,availability,progress,note,saveNote,results);

  const linkedAlice=()=>host.linkedAlice?.()!==false;
  function sourceStatus(mode) {
    if(!report&&mode&&typeof installedAlice==='boolean')return '이 BIN에는 제4차 기체가 이미 들어 있습니다. 원본을 다시 선택하지 않아도 저장할 수 있습니다.';
    if(!report)return mode==='linked'?nightlyLinkedInstructions:instructions;
    if(report.installed)return '제4차 Rev 1 확인 · 저장된 기체 7형태 일치';
    const summary=report.alreadyInstalled?'제4차 Rev 1 확인 · 기체 7형태 일치':
      `제4차 확인 · ${report.addedUnitCount??0}형태 추가 · ${report.beamApplied?'Ex-S 빔포 자동 적용':'Ex-S 전용 빔포 연결 확인 필요'}`;
    // The cartridge can be verified before or after F, so on the F-linked disc
    // this follows its own rule and not what was said when it was connected.
    const hint=mode==='linked'?`ALICE 동승 ${linkedAlice()?'ON':'OFF'}`:report.aliceHint;
    return hint?`${summary} · ${hint}`:summary;
  }
  function refresh() {
    const unavailable=host.unavailableReason?.();
    const ready=!unavailable&&host.canConnect();
    const nightly=host.nightly?.();
    open.textContent=report?'연결 해제':nightly&&typeof installedAlice==='boolean'?'제4차 원본 대조':'제4차 ROM 연동';
    open.disabled=working||!ready;
    undo.hidden=!host.canUndo?.();undo.disabled=working||!ready;
    cancel.hidden=!working;
    const alice=nightly==='linked'&&linkedAlice();
    if(!working&&(nightly!==lastMode||alice!==lastAlice)){
      status.textContent=sourceStatus(nightly);
      lastMode=nightly;lastAlice=alice;
    }
    installed.hidden=typeof installedAlice!=='boolean';
    installed.textContent=installed.hidden?'':alice&&!installedAlice
      ?'✓ 4차 기체 확장 적용됨 · F 연동 저장 시 ALICE 동승 ON'
      :`✓ 4차 기체 확장 적용됨 · ALICE 동승 ${installedAlice?'ON':'OFF'}`;
    status.hidden=Boolean(unavailable);
    note.hidden=Boolean(unavailable);
    saveNote.hidden=Boolean(unavailable)||Boolean(nightly&&nightly!=='linked');
    saveNote.textContent=nightly==='linked'?linkedSaveNote:stableSaveNote;
    if(nightly==='linked')note.textContent='F는 슈퍼계·리얼계 모두 1화 클리어 뒤, 완결편은 새 게임 첫 인터미션부터 기본 5대를 사용할 수 있습니다.';
    else if(nightly==='legacy-linked')note.textContent='이전 연동판은 기존 인터미션 저장에 기체를 지급하지 않습니다. 메인페이지의 ‘편집 유지하고 최신 v0.4로 옮기기’로 최신판을 만들어 주세요.';
    else if(nightly)note.textContent='세이브 인계 없이 완결편 새 게임을 시작하면 첫 인터미션에서 기본 5대를 사용할 수 있습니다.';
    else note.textContent='F: 슈퍼계·리얼계 모두 1화 클리어 뒤 첫 인터미션에서 기본 5기가 사용 가능해집니다. F완결편: 세이브 인계 없는 새 게임의 시작 인터미션에서 기본 5기가 바로 사용 가능해집니다.';
    availability.hidden=!unavailable;
    availability.textContent=unavailable??'';
  }
  function render() {
    results.replaceChildren();results.hidden=!report;
    if(!report)return;
    const group=node('div',undefined,'srw4-source-known');
    for(const asset of report.assets) {
      const name=LABELS[asset.key]??asset.key;
      const row=node('div',undefined,'srw4-source-asset');
      row.append(node('strong',name));
      const previews=node('div',undefined,'srw4-source-previews');
      const presets={'exs-gundam':'ex-s-gundam','s-gcruiser':'s-g-cruiser','exs-gcruiser':'g-cruiser'},preset=presets[asset.key]??asset.key;
      const slot=report.nightly?nightlySrw4IconId(preset):preset==='blood-temple'?62:(report.targetGameId==='srwf-f'?319:336)+['s-gundam','ex-s-gundam','sirbine','zwauss','s-g-cruiser','g-cruiser'].indexOf(preset);
      const rgba=decodeMapIcon(report.targetMapIcons,slot,'player');
      if(rgba)previews.append(iconPreview(rgba,name));
      row.append(previews);
      if(!previews.children.length)row.append(node('small','아이콘 미확인'));
      group.append(row);
    }
    if(report.aliceRegistered){const portrait=alicePortrait(),row=node('div',undefined,'srw4-source-asset');row.append(node('strong','ALICE'));const previews=node('div',undefined,'srw4-source-previews');previews.append(iconPreview(portrait.pixels,'ALICE',portrait.width,portrait.height));row.append(previews);group.append(row);}
    results.append(group);
  }
  function iconPreview(pixels,label,width=16,height=16){
    const wrap=node('figure'),canvas=node('canvas');canvas.width=width;canvas.height=height;canvas.className='srw4-source-icon';canvas.title=label;canvas.setAttribute('aria-label',label);
    const ctx=canvas.getContext?.('2d');if(ctx?.createImageData&&ctx.putImageData){const image=ctx.createImageData(width,height);image.data.set(pixels);ctx.putImageData(image,0,0);}wrap.append(canvas);return wrap;
  }
  async function run(source,undoImport=false) {
    if(working||host.unavailableReason?.()||!host.canConnect())return;
    const picker=file;
    working=true;refresh();progress.hidden=false;progress.removeAttribute('value');status.textContent=source?'제4차 원본을 읽고 있습니다…':undoImport?'가져오기 취소 중…':'연결 해제 중…';
    try {
      const next=await(undoImport?host.undo():host.connect(source));
      if(picker!==file)return;
      report=next;
      const mode=host.nightly?.();
      if(report||(mode&&typeof installedAlice==='boolean'))status.textContent=sourceStatus(mode);
      else if(undoImport)status.textContent='제4차 가져오기를 취소했습니다. 기존 기체와 개인 편집은 유지했습니다.';
      else status.textContent=host.canUndo?.()?'원본 연결을 해제했습니다. 저장하려면 원본을 다시 연결하거나 가져오기를 취소해 주세요.':'제4차 자료 연결을 해제했습니다.';
      status.title=report?`${report.identity.title??'제4차 Rev 1'} · SHA-256 ${report.identity.sha256}`:'';
      render();
    } catch(error) {
      if(picker!==file)return;
      status.textContent=error?.name==='AbortError'?'자료 확인을 중단했습니다.':/[가-힣]/.test(error?.message)?error.message:'제4차 원본을 읽지 못했습니다. 파일을 다시 골라 주세요.';
    } finally {if(picker===file){working=false;progress.hidden=true;refresh();}}
  }
  open.addEventListener('click',()=>{
    if(open.disabled)return;
    if(report)void run(null);
    else file.click();
  });
  undo.addEventListener('click',()=>run(null,true));
  cancel.addEventListener('click',()=>host.cancel?.());
  refresh();
  return Object.freeze({refresh,reset(verifiedInstall){
    const next=createPicker();
    file.replaceWith(next);file=next;
    report=null;working=false;progress.hidden=true;
    installedAlice=verifiedInstall?.aliceEnabled;
    lastMode=host.nightly?.();lastAlice=lastMode==='linked'&&linkedAlice();
    status.title='';status.textContent=sourceStatus(lastMode);render();refresh();},progress(value){
    if(!working)return;
    if(value?.phase==='srw4-read')status.textContent='제4차 원본을 읽고 있습니다…';
    else if(value?.phase==='srw4-source')status.textContent=value.processed>=value.total?'검증 완료 · 기체 추가를 준비하고 있습니다…':'원본 파일을 검증하고 있습니다…';
    else if(value?.phase==='srw4-icon-scan')status.textContent='원본 확인 완료 · 기체 아이콘을 검사하고 있습니다…';
    else if(value?.phase==='srw4-target-check')status.textContent='연결할 기체의 저장 공간을 확인하고 있습니다…';
  }});
}
