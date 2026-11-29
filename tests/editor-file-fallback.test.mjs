import test from "node:test";
import assert from "node:assert/strict";
import { File } from "node:buffer";
import { editorDirectoryFromFiles } from "../assets/mixed-game-folder.mjs";

test("file picker provides read-only original-name files through the shared disc scanner", async () => {
  const bin = new File(["original"], "disc.bin");
  const cue = new File(['FILE "disc.bin" BINARY'], "disc.cue");
  const directory = editorDirectoryFromFiles([bin,cue]);
  const files = [];
  for await (const [name,handle] of directory.entries()) {
    files.push(name);
    assert.equal(handle.kind, "file");
    assert.equal(await handle.getFile(),name === "disc.bin" ? bin : cue);
  }
  assert.deepEqual(files,["disc.bin","disc.cue"]);
  await assert.rejects(directory.getFileHandle("disc.bin",{create:true}),{name:"NotAllowedError"});
  await assert.rejects(directory.getFileHandle("absent.bin"),{name:"NotFoundError"});
});
test("file picker refuses ambiguous names, path separators and oversized selections", () => {
  const f = name => new File([""],name);
  assert.throws(()=>editorDirectoryFromFiles([f("disc.BIN"),f("DISC.bin")]),/이름/);
  assert.throws(()=>editorDirectoryFromFiles([f("folder/disc.bin")]),/이름/);
  assert.throws(()=>editorDirectoryFromFiles(Array.from({length:33},(_,i)=>f(i+".bin"))),/32개/);
});
