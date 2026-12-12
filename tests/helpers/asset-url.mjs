// Tests that must share a module instance with shipped code import it through
// the same cache URL the shipped importers use (scripts/module-revisions.cjs).
import { revisions } from "../../scripts/module-revisions.cjs";

let table = null;
export function assetUrl(name) {
  table ??= revisions();
  const hash = table.get(name);
  if (!hash) throw Error(`unknown asset ${name}`);
  return new URL(`../../assets/${name}?v=20261113-alicecopies1&h=${hash}`, import.meta.url).href;
}
