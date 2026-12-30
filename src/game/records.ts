const KEY = 'blockforge.best.rows.v1';
export function readBest(storage: Pick<Storage,'getItem'>): number {
  try {const n=Number(storage.getItem(KEY));return Number.isSafeInteger(n)&&n>=0?n:0;} catch {return 0;}
}
export function saveBest(storage: Pick<Storage,'getItem'|'setItem'>,score:number): number {
  const best=Math.max(readBest(storage),Number.isSafeInteger(score)&&score>=0?score:0);
  try {storage.setItem(KEY,String(best));} catch { /* private mode or quota */ }
  return best;
}
