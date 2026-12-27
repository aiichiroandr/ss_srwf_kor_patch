import {isLinkedSize} from './nightly-ending-layout.mjs?v=20261113-alicecopies1&h=a80d5868';
import {
  exportEditedImage,
  hasSrw4NativePlan,
  inspectPatchedImage,
  isBrowserBlobReadError,
  readEditorSourceImage,
  previewEditorRecord,
  preflightEditedImage,
  prepareSrw4EditorSource,
  attachSrw4EditorSource,
  preflightSrw4HandPoints,
  clearSrw4EditorSource,
  prepareFCampaignEditorSource,
  attachFCampaignEditorSource,
  clearFCampaignEditorSource,
} from "./editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5";
import {readBattleDialogue} from './editor-battle-dialogue.mjs?v=20261113-alicecopies1&h=da912830';
import {outputCrc32} from './output-crc.mjs?v=20261113-alicecopies1&h=4682206e';
import {isLocalImageId} from './editor-provenance.mjs?v=20261113-alicecopies1&h=8afbe811';
import {findUnsavedEdit} from './editor-reopen-check.mjs?v=20261113-alicecopies1&h=a45d2d97';
import {provenAs} from './proven-files.mjs?v=20261113-alicecopies1&h=b4d3f786';

// The worker body takes its scope and the three core operations so that a test can drive it with a fake scope and fake
// operations. The page's worker starts it below with the real ones.
//
// Job lifecycle. At most one INSPECT or EXPORT job is active. A job is LIVE while it is the active job and its signal has not
// been aborted; only a live job may report progress, publish a session or post a result. CANCEL aborts the active job and
// leaves it active until it has unwound and reported CANCELLED. RESET aborts it, forgets it and drops the session in one
// step, so the next INSPECT can start at once and nothing the old job still holds can reach the new state: the old job
// ends with CANCELLED for its own job number, whatever its core operation does after the abort (a core that ignores the
// abort and resolves anyway changes nothing).
export function createEditorWorker(scope, api) {
  let activeJob = null;
  let editorSession = null;
  let spriteJob = null;
  let editorView = null;
  let editorReference = null;
  // Retain only the latest completed export. Both consumers receive the same
  // immutable, fully validated Blob; in-flight work still owns the job slot.
  let completedExport = null, completedCapacity = null;

  const validWarnings = value => Array.isArray(value)&&value.every(item=>typeof item==='string');
  const validCapacity = value => value?.schema==='srwf.editor-storage-budget.v1'&&value.canExport===true&&Array.isArray(value.rows);
  const validRevision = value => Number.isSafeInteger(value)&&value>=0;
  const abortError = () => new DOMException("Operation aborted", "AbortError");
  const abortJob = (job) => { if (!job.controller.signal.aborted) job.controller.abort(abortError()); };

  function abortSprite(){if(spriteJob){abortJob(spriteJob);spriteJob=null;}}
  async function runSpritePreview(m){
    if(typeof m.previewId!=='string'||m.previewId.length>128||!api.previewEditorBattle)return;
    if(activeJob||!editorSession||m.sessionToken!==editorSession.sessionToken){
      scope.postMessage({type:'SPRITE_PREVIEW_ERROR',previewId:m.previewId,sessionToken:m.sessionToken});return;
    }
    abortSprite();
    const session=editorSession,controller=new AbortController(),job={previewId:m.previewId,controller};spriteJob=job;
    const live=()=>spriteJob===job&&editorSession===session&&!controller.signal.aborted;
    try {
      const result=await api.previewEditorBattle(session,m.request,{signal:controller.signal});
      if(live())scope.postMessage({type:'SPRITE_PREVIEW_COMPLETE',previewId:m.previewId,sessionToken:session.sessionToken,result},
        [...new Set(result.assets.map(x=>x.pixels.buffer))]);
    } catch {
      if(live())scope.postMessage({type:'SPRITE_PREVIEW_ERROR',previewId:m.previewId,sessionToken:session.sessionToken});
    } finally {if(spriteJob===job)spriteJob=null;}
  }

  scope.addEventListener("message", (event) => {
    const message = event.data;
    if (!message || typeof message.type !== "string") return;

    if (message.type === "CANCEL") {
      if (activeJob && (!message.jobId || message.jobId === activeJob.jobId)) {completedCapacity=null;abortJob(activeJob);}
      return;
    }
    if(message.type==='SPRITE_PREVIEW'){void runSpritePreview(message);return;}
    if(message.type==='SPRITE_PREVIEW_CANCEL'){if(spriteJob?.previewId===message.previewId)abortSprite();return;}
    if (message.type === "RESET") {
      abortSprite();
      if (activeJob) abortJob(activeJob);
      activeJob = null;
      if (editorSession) api.clearSrw4EditorSource?.(editorSession);
      if (editorSession) api.clearFCampaignEditorSource?.(editorSession);
      editorSession = null;
      editorView = null;
      editorReference = null;
      completedExport = null; completedCapacity=null;
      return;
    }
    if (["INSPECT", "EXPORT", "PREFLIGHT", "SRW4_CONNECT", "SRW4_DISCONNECT", "F_CAMPAIGN_CONNECT", "F_CAMPAIGN_DISCONNECT", "UPGRADE_DISC"].includes(message.type)) {
      void runJob(message);
      return;
    }
    if (message.type === "PREVIEW") {
      void runPreview(message);
    }
    if(message.type==='BATTLE_DIALOGUE')void runBattleDialogue(message);
    if (message.type === "ANIMATION_SOURCE") {
      void runAnimationSource(message);
    }
  });

  const requireExportLive = (job, session) => {
    if (activeJob !== job || editorSession !== session) abortJob(job);
    job.controller.signal.throwIfAborted();
  };

  // No SHA-256 of the whole image is taken here: every writer reads back what it wrote, the image is opened again before
  // it is offered, and the page takes the hash when its user asks for it.
  async function prepareExport(session, request, job, { onProgress, onBudget, endingDonor } = {}) {
    // A picked File is outside the JSON edit key. Never reuse a previous
    // export in place of proving it or retain its result after deselection.
    const key = endingDonor ? null : exportRequestKey(request);
    requireExportLive(job, session);
    completedCapacity=null;
    if (key !== null && completedExport?.session === session && completedExport.key === key) {
      const cached = completedExport;
      if (cached.hasBudget) onBudget?.(cached.budget);
      return cached;
    }
    completedExport = null;
    let budget, hasBudget = false;
    const result = await api.exportEditedImage(session, request, {
      ...(endingDonor ? { endingDonor } : {}),
      signal: job.controller.signal,
      onProgress,
      unhashed: true,
      onBudget: value => {
        if (activeJob !== job || editorSession !== session || job.controller.signal.aborted) return;
        budget = value; hasBudget = true; onBudget?.(value);
      },
    });
    requireExportLive(job, session);
    return { session, key, revision:job.revision, result, budget, hasBudget };
  }

  // The last step before a file is offered: a later visit must be able to open it and find every edit in it, and
  // nothing else changed. It is opened here with the same reader and compared with the request and the open image. The
  // open session and its edits stay as they are, whatever comes of it.
  async function requireReopens(prepared, request, job, onProgress) {
    const { session, result } = prepared, { signal } = job.controller;
    if (prepared.reopened || !api.findUnsavedEdit || api.isNumbersOnly?.(session)) return;
    onProgress({ phase: "output-check", indeterminate: true });
    let missing;
    const reopen = async (readInSlices) => {
      const { gameId, targetSha256, baseTargetSha256 = targetSha256 } = session.descriptor;
      const reopened = await api.inspectPatchedImage(result.outputBlob,
        { gameId, targetSize: result.outputBlob.size, targetSha256: baseTargetSha256, imageKind: "local" },
        { signal, ...(readInSlices ? { readInSlices: true } : {}),
          tailReferenceBlob: editorReference ?? (editorView.targetHash === baseTargetSha256 ? session.sourceBlob : null) });
      requireExportLive(job, session);
      return reopened;
    };
    try {
      let view = result.outputBlob === session.sourceBlob ? editorView : prepared.saveCatalog;
      if (!view) {
        let reopened;
        try { reopened = await reopen(false); } catch (error) {
          if (signal.aborted || error?.name === "AbortError" || error?.code === "EDITOR_TSR_REFERENCE_REQUIRED") throw error;
          // A long read that broke off says nothing about the file: it is read once more, in bounded slices.
          reopened = await reopen(true);
        }
        if (!api.isNumbersOnly?.(reopened.session)) view = prepared.saveCatalog = reopened.view;
      }
      missing = view?.targetHash !== result.sha256 ? { reason: "unreadable", cause: "hash" }
        : result.srw4Installed && !view.srw4Installed ? { reason: "missing", kind: "switch", field: "srw4Installed" }
          : await api.findUnsavedEdit(request, view, editorView);
    } catch (error) {
      // A file that could not be read to its end is a reading problem, not a fault of the edits.
      if (signal.aborted || error?.name === "AbortError" || isBrowserBlobReadError(error) || error?.code === "EDITOR_IMAGE_READ_FAILED") throw error;
      // Such a file opens as well, once its unedited image is picked next to it.
      if (error?.code !== "EDITOR_TSR_REFERENCE_REQUIRED") missing = { reason: "unreadable", cause: causeToken(error) };
    }
    requireExportLive(job, session);
    if (missing) {
      throw Object.assign(makeError("EDITOR_OUTPUT_CHECK_FAILED", "The written image does not open again with the requested edits."),
        { details: { reason: "missing", ...missing } });
    }
    prepared.reopened = true;
  }

  // What the page gets. A file to offer comes with the checksum its ZIP needs. For the linked disc it is what the reopened
  // file holds that counts, as the last step has just read it; without a hash the file itself cannot be offered.
  async function finishedResult(prepared, forLinkedDisc, options) {
    const { result, saveCatalog } = prepared;
    if (!forLinkedDisc) {
      const crc = await outputCrcOf(prepared, options);
      return crc === undefined ? result : { ...result, verifiedBinCrc32: crc };
    }
    const view = result.outputBlob === editorSession.sourceBlob ? editorView : saveCatalog;
    return { ...result, ...(isLocalImageId(result.sha256) ? { sha256: null, receipt: null } : {}), ...(view ? { view } : {}) };
  }
  // Joined from the blocks of the opened image and the few that were written; see output-crc.mjs.
  async function outputCrcOf(prepared, { signal, onProgress } = {}) {
    return prepared.crc32 ??= await api.outputCrc32?.(prepared.result.outputBlob, { signal, onProgress });
  }

  function rememberExport(prepared, job) {
    requireExportLive(job, prepared.session);
    if (prepared.key !== null) completedExport = prepared;
  }

  async function runBattleDialogue(message){
    const session=editorSession;
    try{
      if(!session||message.sessionToken!==session.sessionToken||!Number.isInteger(message.pilot)||message.pilot<1||message.pilot>399)throw Error('전투대사를 확인할 ROM·파일럿을 선택해주세요.');
      const catalog=await api.readBattleDialogue(session,message.pilot);
      if(editorSession!==session)throw Error('ROM 세션이 바뀌었습니다.');
      scope.postMessage({type:'BATTLE_DIALOGUE_COMPLETE',previewId:message.previewId,catalog});
    }catch(error){scope.postMessage({type:'BATTLE_DIALOGUE_ERROR',previewId:message.previewId,error:error.message||'기존 전투대사를 읽지 못했습니다.'});}
  }

  async function runAnimationSource(message){
    const session=editorSession;
    if(activeJob?.kind==='save-catalog'&&activeJob.controller.signal.aborted)activeJob=null;
    if(message.includeSaveCatalog===true&&activeJob?.kind==='animation-source'&&session&&message.sessionToken===session.sessionToken
      &&typeof message.previewId==='string'&&message.previewId.length>=8&&message.previewId.length<=128){abortJob(activeJob);activeJob=null;}
    if(activeJob||!session||message.sessionToken!==session.sessionToken){
      scope.postMessage({type:'ANIMATION_SOURCE_ERROR',previewId:message.previewId,error:'검증한 ROM 세션이 없습니다. 작업을 마친 뒤 다시 열어 주세요.'});return;
    }
    const job={jobId:message.previewId,revision:message.revision,kind:message.includeSaveCatalog===true?'save-catalog':'animation-source',controller:new AbortController()};activeJob=job;
    try{
      const original=api.readEditorSourceImage?.(session);
      let blob=original?.blob??session.sourceBlob,descriptor=original?.descriptor??session.descriptor;
      let prepared;
      if(message.request){
        prepared=await prepareExport(session,message.request,job);
        const result=prepared.result;
        blob=result.outputBlob;descriptor={...descriptor,targetSize:blob.size,targetSha256:result.sha256};
      }
      requireExportLive(job,session);
      let saveCatalog;
      // A game file handed out together with a save is a finished image as well.
      if(prepared&&message.includeSaveCatalog===true)await requireReopens(prepared,message.request,job,()=>{});
      if(message.includeSaveCatalog===true){
        if(api.isNumbersOnly?.(session))throw makeError('EDITOR_SAVE_CATALOG_INVALID','이 Nightly ROM의 전체 세이브 연결 카탈로그는 검증되지 않았습니다.');
        saveCatalog=prepared?.saveCatalog??(!message.request?editorView:null);
        if(!saveCatalog){
          const inspected=await api.inspectPatchedImage(blob,{gameId:descriptor.gameId,targetSize:blob.size,
            targetSha256:session.descriptor.baseTargetSha256??session.descriptor.targetSha256,imageKind:'local'},
            {signal:job.controller.signal});
          requireExportLive(job,session);saveCatalog=inspected.view;
        }
        if(saveCatalog?.targetHash!==descriptor.targetSha256||saveCatalog?.gameId!==descriptor.gameId)
          throw makeError('EDITOR_SAVE_CATALOG_INVALID','세이브에 연결할 ROM 출력과 기체 정보가 일치하지 않습니다.');
        if(prepared)prepared.saveCatalog=saveCatalog;
      }
      requireExportLive(job,session);
      const saveCrc=saveCatalog&&prepared?await outputCrcOf(prepared,{signal:job.controller.signal}):undefined;
      const saveOutput=saveCatalog&&prepared?{sha256:prepared.result.sha256,receipt:prepared.result.receipt,cueText:prepared.result.cueText,
        ...(saveCrc===undefined?{}:{verifiedBinCrc32:saveCrc})}:null;
      requireExportLive(job,session);
      scope.postMessage({type:'ANIMATION_SOURCE_COMPLETE',previewId:message.previewId,blob,descriptor,...saveCatalog?{saveCatalog,saveOutput}:{}});
      if(prepared)rememberExport(prepared,job);
    }catch(error){if(activeJob===job)completedExport=null;scope.postMessage({type:'ANIMATION_SOURCE_ERROR',previewId:message.previewId,error:typeof error?.message==='string'?error.message:'미리보기용 편집본을 준비하지 못했습니다.',errorCode:typeof error?.code==='string'?error.code:null,details:safeDetails(error?.details)});}
    finally{if(activeJob===job)activeJob=null;}
  }

  async function runPreview(message) {
    // The preview belongs to the session it was asked for: when that session is reset or replaced while the picture is
    // being read, the answer is "no longer available" instead of a picture of the old image.
    const session = editorSession;
    try {
      if (!session || message.sessionToken !== session.sessionToken) {
        throw makeError("EDITOR_SESSION_MISSING", "The authenticated editor session is no longer available.");
      }
      const result = await api.previewEditorRecord(session, message.kind, message.recordIndex,
        {...message.unitPreset===undefined?{}:{unitPreset:message.unitPreset},
          ...message.heroFaceId===undefined?{}:{heroFaceId:message.heroFaceId},
          ...message.alicePilot===undefined?{}:{alicePilot:message.alicePilot}});
      if (editorSession !== session) {
        throw makeError("EDITOR_SESSION_MISSING", "The authenticated editor session is no longer available.");
      }
      const response = {
        type: "PREVIEW_COMPLETE",
        previewId: message.previewId,
        kind: result.kind,
        recordIndex: result.recordIndex,
        image: result.image,
        imageSource: result.imageSource === "save" ? "save" : result.imageSource === "reference" ? "reference" : "record",
      };
      scope.postMessage(response, result.image ? [result.image.pixels.buffer] : []);
    } catch (error) {
      scope.postMessage({
        type: "PREVIEW_ERROR",
        previewId: message.previewId,
        kind: message.kind,
        recordIndex: message.recordIndex,
        error: typeof error?.message === "string" ? error.message : "Preview is unavailable.",
      });
    }
  }

  async function runJob(message) {
    if(activeJob?.kind==='save-catalog'&&activeJob.controller.signal.aborted)activeJob=null;
    // Speculative preview reads must yield to real editing/source/output work.
    // Invalid requests cannot cancel them; late results retain their own guard.
    if (activeJob?.kind === 'animation-source' && typeof message.jobId === 'string'
      && message.jobId.length >= 8 && message.jobId.length <= 128) {
      abortJob(activeJob);
      activeJob = null;
    }
    if (activeJob) {
      postError(message.jobId, "EDITOR_BUSY", "Another editor operation is already running.");
      return;
    }
    if (typeof message.jobId !== "string" || message.jobId.length < 8 || message.jobId.length > 128) {
      postError(message.jobId, "EDITOR_JOB_INVALID", "The editor operation identity is invalid.");
      return;
    }

    const controller = new AbortController();
    const job = { jobId: message.jobId, revision:message.revision, controller };
    abortSprite();
    activeJob = job;
    const live = () => activeJob === job && !controller.signal.aborted;
    // The last check before a job publishes anything. The core operations check the signal between their reads, but the
    // last read can finish after the abort arrived.
    const requireLive = () => {
      if (!live()) {
        abortJob(job);
        throw controller.signal.reason ?? abortError();
      }
    };
    // Blob streams can produce thousands of chunks per image. Send the first
    // update of each phase and each visible percentage instead of asking the
    // page to rebuild its progress panel for every chunk. This is job-local;
    // cancellation and a new job cannot inherit an earlier job's progress.
    let lastProgress = null;
    const onProgress = (progress) => {
      if (!live()) return;
      const total = Number.isSafeInteger(progress?.total) && progress.total > 0 ? progress.total : 1;
      const processed = Number.isSafeInteger(progress?.processed) && progress.processed >= 0
        ? Math.min(progress.processed, total) : 0;
      const percent = Math.floor(processed * 100 / total);
      const indeterminate = progress?.indeterminate === true;
      if (lastProgress && lastProgress.phase === progress?.phase && lastProgress.total === total
        && lastProgress.indeterminate === indeterminate && lastProgress.percent === percent
        && processed >= lastProgress.processed) return;
      lastProgress = { phase: progress?.phase, total, processed, percent, indeterminate };
      postProgress(message.jobId, { ...progress, processed, total });
    };
    try {
      if (message.type === "INSPECT") {
        completedCapacity=null;
        // The session of the image that is open stays until another image has been opened: a refused or cancelled
        // inspect leaves the edits on screen exportable. Only a successful inspect or RESET replaces it.
        const result = await api.inspectPatchedImage(message.imageBlob, message.descriptor, {
          signal: controller.signal,
          onProgress,
          readInSlices: message.readInSlices === true,
          tailReferenceBlob: message.tailReferenceBlob,
        });
        requireLive();
        // The picked file itself, read from front to back and found to be an original or a published BIN: the page
        // notes it on the object it keeps, and nobody proves that file again.
        const proven = api.provenAs?.(message.imageBlob);
        scope.postMessage({
          type: "INSPECT_COMPLETE",
          jobId: message.jobId,
          view: result.view,
          ...(typeof proven === "string" ? { proven } : {}),
        });
        if (editorSession) api.clearSrw4EditorSource?.(editorSession);
        if (editorSession) api.clearFCampaignEditorSource?.(editorSession);
        editorSession = result.session;
        editorView = result.view;
        editorReference = message.tailReferenceBlob ?? null;
        completedExport = null;
        return;
      }

      if (!editorSession) {
        throw makeError("EDITOR_SESSION_MISSING", "The authenticated editor session is no longer available.");
      }
      if(message.type==='UPGRADE_DISC'){
        if(message.sessionToken!==editorSession.sessionToken)
          throw makeError('EDITOR_SESSION_MISSING','현재 ROM 세션과 업데이트 요청이 일치하지 않습니다.');
        // The older image stays open; the page opens the result as a new one.
        const {outputBlob}=await api.upgradeNightlyDisc(editorSession,{signal:controller.signal,onProgress});
        requireLive();
        scope.postMessage({type:'UPGRADE_DISC_COMPLETE',jobId:message.jobId,outputBlob});
        return;
      }
      if(message.type==='F_CAMPAIGN_CONNECT'||message.type==='F_CAMPAIGN_DISCONNECT'){
        if(message.sessionToken!==editorSession.sessionToken)
          throw makeError('EDITOR_SESSION_MISSING','현재 완결편과 F 연결 요청이 일치하지 않습니다.');
        completedExport=null;completedCapacity=null;
        let catalog=null;
        if(message.type==='F_CAMPAIGN_CONNECT'){
          const prepared=await api.prepareFCampaignEditorSource(editorSession,message.sourceBlob,{signal:controller.signal,onProgress});
          requireLive();
          catalog=await api.attachFCampaignEditorSource(editorSession,prepared,{signal:controller.signal,onProgress});
          requireLive();
        }else{
          requireLive();api.clearFCampaignEditorSource(editorSession);
        }
        completedExport=null;
        scope.postMessage({type:'F_CAMPAIGN_SOURCE_COMPLETE',jobId:message.jobId,catalog});
        return;
      }
      if (message.type === 'SRW4_CONNECT' || message.type === 'SRW4_DISCONNECT') {
        if (message.sessionToken !== editorSession.sessionToken)
          throw makeError('EDITOR_SESSION_MISSING', '현재 ROM 세션과 제4차 연결 요청이 일치하지 않습니다.');
        completedExport=null;completedCapacity=null;
        let catalog = null;
        if (message.type === 'SRW4_CONNECT') {
          const prepared = await api.prepareSrw4EditorSource(message.sourceBlob, {signal:controller.signal,onProgress,session:editorSession});
          requireLive();
          if(message.restorations!==undefined){
            onProgress({phase:'srw4-target-check',indeterminate:true});
            await api.preflightSrw4HandPoints(editorSession,message.restorations,{signal:controller.signal});
            requireLive();
          }
          catalog = await api.attachSrw4EditorSource(editorSession, prepared, {
            signal:controller.signal,onProgress,linkedPreviewBlob:message.linkedPreviewBlob,
          });
          requireLive();
        } else {
          requireLive(); api.clearSrw4EditorSource(editorSession);
        }
        completedExport = null;
        scope.postMessage({type:'SRW4_SOURCE_COMPLETE',jobId:message.jobId,catalog});
        return;
      }
      // Only the authenticated, untouched standalone release can take this route.
      // A default is reconstructed from our own inspection, not from UI counters.
      const forLinkedDisc = message.type === "EXPORT" && message.forLinkedDisc === true && !api.isNumbersOnly?.(editorSession);
      if ((forLinkedDisc || message.checkLinkedRoom === true && message.type === 'PREFLIGHT')
          && typeof message.linkedFourth === 'boolean' && api.linkedDefault
          && message.request?.sessionToken === editorSession.sessionToken) {
        const key = exportRequestKey(message.request);
        const expected = key === null ? null : await api.linkedDefault(editorSession,editorView,message.linkedFourth);
        requireLive();
        if (expected && key === exportRequestKey(expected)) {
          scope.postMessage({type:'LINKED_DEFAULT',jobId:message.jobId,revision:job.revision,
            sessionToken:editorSession.sessionToken,srw4:message.linkedFourth});
          return;
        }
      }
      if(message.type==='PREFLIGHT'){
        // Reuse a report only, never packed data or a final-write shortcut.
        // Both the report and any verified export become stale on edit/relink.
        const key=exportRequestKey(message.request),session=editorSession,revision=job.revision;
        const reusable=key!==null&&validRevision(revision);
        const previous=reusable&&completedCapacity?.session===session&&completedCapacity.key===key&&completedCapacity.revision===revision?completedCapacity:null;
        if(!previous)completedCapacity=null;
        const checked=reusable&&completedExport?.session===session&&completedExport.key===key&&completedExport.revision===revision&&completedExport.hasBudget&&validCapacity(completedExport.budget)&&validWarnings(completedExport.result.safetyWarnings)
          ?completedExport:null;
        const budget=previous?.budget??(checked?Object.freeze({...checked.budget,safetyWarnings:checked.result.safetyWarnings})
          :await api.preflightEditedImage(session,message.request,{signal:controller.signal,onProgress}));
        requireLive();
        scope.postMessage({type:'PREFLIGHT_COMPLETE',jobId:message.jobId,budget,safetyWarnings:budget?.safetyWarnings??[]});
        if(reusable&&validCapacity(budget)&&validWarnings(budget.safetyWarnings)&&!checked)completedCapacity={session,key,revision,budget};
        return;
      }
      if (forLinkedDisc) scope.postMessage({type:'LINKED_EDITS',jobId:message.jobId});
      const endingDonor = message.endingDonor;
      if (endingDonor && (!(endingDonor instanceof Blob) || forLinkedDisc || !editorView?.nightlyFull
          || !editorView.linkedDisc || editorView.hasFCredits)) {
        throw makeError("EDITOR_F_ENDING_SOURCE_INVALID", "This image cannot take an extra movie.");
      }
      const prepared = await prepareExport(editorSession, message.request, job, {
        onProgress, endingDonor,
        onBudget:(budget)=>{if(live())scope.postMessage({type:'STORAGE_BUDGET',jobId:message.jobId,budget});},
      });
      // Taken first, so that opening the file again stays the last step before it is offered.
      if (!forLinkedDisc) await outputCrcOf(prepared, { signal: controller.signal, onProgress });
      await requireReopens(prepared, message.request, job, onProgress);
      requireLive();
      const result = await finishedResult(prepared, forLinkedDisc, { signal: controller.signal, onProgress });
      requireLive();
      scope.postMessage({ type: "EXPORT_COMPLETE", jobId: message.jobId, result });
      rememberExport(prepared, job);
    } catch (error) {
      if (message.type === "EXPORT" && activeJob === job) completedExport = null;
      if (controller.signal.aborted || error?.name === "AbortError") {
        scope.postMessage({ type: "CANCELLED", jobId: message.jobId });
      } else {
        postError(
          message.jobId,
          isBrowserBlobReadError(error) ? "EDITOR_IMAGE_READ_FAILED"
            : typeof error?.code === "string" ? error.code : "EDITOR_FAILED",
          typeof error?.message === "string" ? error.message : "The editor operation failed.",
          error?.details,
        );
      }
    } finally {
      // Only this job's own entry is cleared: after RESET the active job may already be a newer one with the same number.
      if (activeJob === job) activeJob = null;
    }
  }

  function postProgress(jobId, progress) {
    const total = Number.isSafeInteger(progress?.total) && progress.total > 0 ? progress.total : 1;
    const processed = Number.isSafeInteger(progress?.processed) && progress.processed >= 0
      ? Math.min(progress.processed, total)
      : 0;
    scope.postMessage({
      type: "PROGRESS",
      jobId,
      phase: progress?.phase === "compress" ? "compress" : progress?.phase,
      processed,
      total,
      ...(progress?.indeterminate === true ? { indeterminate: true } : {}),
    });
  }

  function postError(jobId, code, message, details = null) {
    scope.postMessage({
      type: "ERROR",
      jobId: typeof jobId === "string" ? jobId : null,
      error: { code, message, details: safeDetails(details) },
    });
  }

  return Object.freeze({ safeDetails });
}

// Cache only plain, exact JSON data. Values JSON would omit or coerce (own
// undefined fields, sparse arrays, non-finite numbers, accessors, and so on)
// must still reach the core's original validation instead of hitting a cache.
function exportRequestKey(request) {
  const ancestors = new Set();
  const exact = value => {
    if (value === null || typeof value === "string" || typeof value === "boolean") return true;
    if (typeof value === "number") return Number.isFinite(value) && !Object.is(value, -0);
    if (typeof value !== "object" || ancestors.has(value)) return false;
    const array = Array.isArray(value), prototype = Object.getPrototypeOf(value);
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) return false;
    const keys = Reflect.ownKeys(value);
    if (array && (keys.length !== value.length + 1
      || keys.some((key, index) => key !== (index === value.length ? "length" : String(index))))) return false;
    ancestors.add(value);
    try {
      return keys.every(key => {
        if (array && key === "length") return true;
        const field = Object.getOwnPropertyDescriptor(value, key);
        return typeof key === "string" && field.enumerable && Object.hasOwn(field, "value") && exact(field.value);
      });
    } finally { ancestors.delete(value); }
  };
  try { return exact(request) ? JSON.stringify(request) : null; }
  catch { return null; }
}

// What may travel with an error: whole numbers (for example how many bytes an export overshoots its slot) and, under
// the four keys that say what was refused (`kind` of record, `field`, `reason`, `cause`), a short token such as
// `pilot`, `specialAbilities`, `capacity` or `hero-slot`. Nothing else crosses: no free text, no other key's string.
const DETAIL_TOKEN_KEYS = new Set(["kind", "field", "reason", "cause", "component"]);
const DETAIL_TOKEN = /^[A-Za-z][A-Za-z0-9-]{0,39}$/;
function safeDetails(details) {
  if (details === null || typeof details !== "object" || Array.isArray(details)) return null;
  const result = {};
  for (const [key, value] of Object.entries(details)) {
    if (Number.isSafeInteger(value)) result[key] = value;
    else if (DETAIL_TOKEN_KEYS.has(key) && typeof value === "string" && DETAIL_TOKEN.test(value)) result[key] = value;
  }
  return Object.keys(result).length > 0 ? result : null;
}

// What stopped a check, as a short token the page may show: the error's code, or else its name.
function causeToken(error) {
  const text = typeof error?.code === "string" && error.code ? error.code : typeof error?.name === "string" ? error.name : "";
  return text.replace(/[^A-Za-z0-9]+/g, "-").replace(/^[^A-Za-z]+/, "").slice(0, 40) || "error";
}

function makeError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

if (new URL(import.meta.url).searchParams.get('factory') !== '1'
  && typeof self !== "undefined" && typeof self.addEventListener === "function") {
  let nightly;
  const loadNightly=()=>import('./nightly-main-editor.mjs?v=20261113-alicecopies1&h=5be773e1').then(module=>nightly=module);
  const isNightly=session=>nightly?.isNightlyMainSession(session)===true;
  // Numbers-only sessions of older builds stop here; the current v0.4 builds
  // run through the stable core and share its preview and dialogue readers.
  const isScalar=session=>isNightly(session)&&!nightly.isFullNightlySession(session);
  const unsupportedNightly=()=>{throw makeError('EDITOR_REQUEST_INVALID','이전 v0.4 빌드에서는 이 기능을 사용할 수 없습니다.');};
  createEditorWorker(self, {
    inspectPatchedImage:async (blob,descriptor,options)=>{
      if(descriptor?.gameId==='srwf-final'&&(isLinkedSize(blob?.size)||blob?.size===522435648)){
        const mod=await loadNightly();
        if(mod.acceptsNightlyMainEditor(blob,descriptor))return mod.inspectNightlyMainEditor(blob,descriptor,options);
      }
      return inspectPatchedImage(blob,descriptor,options);
    },
    isNumbersOnly:isScalar,findUnsavedEdit,outputCrc32,provenAs,
    upgradeNightlyDisc:async(session,options)=>(await loadNightly()).upgradeNightlyMainEditor(session,options),
    exportEditedImage:(session,...args)=>isNightly(session)?nightly.exportNightlyMainEditor(session,...args):exportEditedImage(session,...args),
    preflightEditedImage:(session,...args)=>isNightly(session)?nightly.preflightNightlyMainEditor(session,...args):preflightEditedImage(session,...args),
    readEditorSourceImage:session=>isScalar(session)?null:nightly?.endingSource(session)??readEditorSourceImage(session),
    previewEditorRecord:(session,...args)=>isNightly(session)?nightly.previewNightlyMainRecord(session,...args):previewEditorRecord(session,...args),
    previewEditorBattle:(session,...args)=>isScalar(session)?unsupportedNightly():import('./editor-battle-disc-preview.mjs?v=20261113-alicecopies1&h=885c3820').then(m=>m.previewEditorBattle(session,...args)),
    readBattleDialogue:(session,...args)=>isScalar(session)?unsupportedNightly():readBattleDialogue(session,...args),
    async linkedDefault(session,view,fourth){
      if (!isNightly(session) || !nightly.isFullNightlySession(session) || session.nightly!=='solo'
          || hasSrw4NativePlan(session)!==fourth) return null;
      try {
        const {linkedDefaultRequest}=await import('./nightly-linked-defaults.mjs?v=20261113-alicecopies1&h=619d0f60');
        return linkedDefaultRequest(view,fourth);
      } catch { return null; } // The ordinary writer handles unsupported layouts and reports errors.
    },
    prepareSrw4EditorSource:(blob,options)=>isNightly(options.session)?nightly.prepareNightlyMainSrw4(blob,options):prepareSrw4EditorSource(blob,options),
    preflightSrw4HandPoints:(session,...args)=>isScalar(session)?unsupportedNightly():preflightSrw4HandPoints(session,...args),
    attachSrw4EditorSource:(session,...args)=>isNightly(session)?nightly.attachNightlyMainSrw4(session,...args):attachSrw4EditorSource(session,...args),
    clearSrw4EditorSource:session=>isNightly(session)?nightly.clearNightlyMainSrw4(session):clearSrw4EditorSource(session),
    prepareFCampaignEditorSource:(session,...args)=>isNightly(session)?unsupportedNightly():prepareFCampaignEditorSource(session,...args),
    attachFCampaignEditorSource,clearFCampaignEditorSource:session=>{if(!isNightly(session))clearFCampaignEditorSource(session);},
  });
}
