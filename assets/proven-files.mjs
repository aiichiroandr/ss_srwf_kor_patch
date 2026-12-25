// Which files have been read from front to back and found to be a given original or published BIN, for as long as this
// page or worker keeps them. A file handed to a worker is a new object there: whoever hands it over passes
// `provenAs(file)` along and the other side notes it again. A file that changes on disk can no longer be read at all.
const proven=new WeakMap();
export const provenAs=blob=>proven.get(blob);
export function noteProven(blob,sha256){proven.set(blob,sha256);}
