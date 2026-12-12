export async function directoryForGame(directory, handles, imageGames, gameId) {
  const selected = new Set([...imageGames].filter(([, game]) => game === gameId).map(([name]) => name.toLowerCase()));
  const allowed = new Set(selected);
  for (const handle of handles) {
    if (!/\.cue$/i.test(handle.name)) continue;
    const file = await handle.getFile();
    if (file.size > 65536) continue;
    const refs = [...(await file.text()).matchAll(/^\s*FILE\s+"([^"]+)"\s+BINARY\s*$/gim)].map(match => match[1].toLowerCase());
    if (!refs.some(name => selected.has(name))) continue;
    if (refs.some(name => imageGames.has(name) && imageGames.get(name) !== gameId)) {
      throw new Error("CUE가 서로 다른 게임의 BIN을 함께 참조합니다.");
    }
    allowed.add(handle.name.toLowerCase());
    for (const name of refs) allowed.add(name);
  }
  const files = handles.filter(handle => allowed.has(handle.name.toLowerCase()) || !/\.(bin|img|iso|chd|cue)$/i.test(handle.name));
  return {
    kind: "directory", name: directory.name,
    async *values() { yield* files; },
    async *entries() { for (const handle of files) yield [handle.name, handle]; },
    async getFileHandle(name) {
      const handle = files.find(file => file.name === name);
      if (!handle) throw new DOMException("File not in selected game", "NotFoundError");
      return handle;
    },
  };
}


// The browser file picker grants read-only access. Reuse the same source
// discovery and complete disc verification as the native folder picker.
export function editorDirectoryFromFiles(files) {
  if (!files || !Number.isSafeInteger(files.length) || files.length < 1 || files.length > 32) {
    throw new Error("같이 사용할 파일을 한 번에 최대 32개까지 선택해 주세요.");
  }
  const entries = new Map(), folded = new Set();
  for (const file of files) {
    const name = file?.name;
    if (!(file instanceof Blob) || typeof name !== "string" ||
        !name || /[\x00/\\]/.test(name) || folded.has(name.normalize("NFC").toLowerCase())) {
      throw new Error("이름이 같은 파일이 있습니다. 필요한 파일만 한 번에 선택해 주세요.");
    }
    folded.add(name.normalize("NFC").toLowerCase());
    entries.set(name, Object.freeze({kind:"file",name,getFile:async()=>file}));
  }
  return Object.freeze({
    kind:"directory", name:"선택한 파일",
    async *values() { yield* entries.values(); },
    async *entries() { yield* entries; },
    async getFileHandle(name,{create=false}={}) {
      if (create) throw new DOMException("Selected files are read-only", "NotAllowedError");
      if (!entries.has(name)) throw new DOMException("File not selected", "NotFoundError");
      return entries.get(name);
    },
  });
}

// Native and mobile pickers both expose only the selected folder's top-level
// disc files. Do not inspect nested folders or read unrelated file contents.
export async function directDiscFiles(selection) {
  const files = [];
  const add = file => {
    if (file instanceof Blob && /\.(bin|img)$/i.test(file.name)) {
      if (files.length >= 32) throw Error("디스크 이미지가 너무 많습니다. 필요한 폴더나 파일을 직접 골라 주세요.");
      files.push(file);
    }
  };
  if (typeof selection?.values === "function" && selection.kind === "directory") {
    for await (const handle of selection.values()) {
      if (handle.kind === "file" && /\.(bin|img)$/i.test(handle.name)) add(await handle.getFile());
    }
  } else {
    for (const file of selection ?? []) {
      const parts = file.webkitRelativePath?.split("/");
      if (parts?.length === 2 && parts[1] === file.name) add(file);
    }
  }
  return files;
}

export async function selectFolderDisc(files, {trackSize, fullSize, isAlternate} = {}) {
  const one = candidates => {
    if (candidates.length > 1) throw Object.assign(Error("이 폴더에 후보가 여러 개 있습니다. 파일을 직접 골라 주세요."), {code: "FOLDER_AMBIGUOUS"});
    return candidates[0] ?? null;
  };
  const track = one(files.filter(file => file.size === trackSize));
  if (track) return track;
  const full = fullSize && one(files.filter(file => file.size === fullSize));
  if (full) return full.slice(0, trackSize);
  if (!isAlternate) return null;
  const alternates = [];
  for (const file of files) {
    if (await isAlternate(file)) alternates.push(file);
  }
  return one(alternates);
}
