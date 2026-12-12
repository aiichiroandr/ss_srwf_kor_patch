import {localEditorReview} from './editor-local-config.mjs?v=20261113-alicecopies1&h=f13e5b53';
import * as publicGlyphs from './editor-glyphs.mjs?v=20261113-alicecopies1&h=81f3f8b5';
import {createPreviewResources} from './editor-preview-resources.mjs?v=20261113-alicecopies1&h=e75077fe';

// Accepted releases remain usable when the optional local review workspace is
// absent. Its path is fixed here, never supplied by a URL or user input.
const publicSupport = Object.freeze({
  rows:Object.freeze([]), isCompatible:()=>false, isReviewRow:()=>false,
  isTarget:()=>false, glyphTools:()=>publicGlyphs, runtimeManifest:()=>null,
  releaseForTarget:()=>null, workerUrls:Object.freeze([]), createPreviewResources,
});
let support=publicSupport;
if(localEditorReview===true){
  const reviewPath='../editor-review/editor-support.mjs';
  support=(await import(new URL(reviewPath,import.meta.url).href)).editorReviewSupport;
}
export const editorReviewSupport=support;
