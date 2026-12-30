import { emptyBoard, spawn, move, rotate, drop, place, findFullRows, clearRows, enterPiece, aboveCeiling, type Board, type Piece } from './engine';
export type Status = 'ready' | 'playing' | 'paused' | 'over';
export type Phase = 'falling' | 'clearing' | 'collapse';
export type Action = 'start' | 'pause' | 'left' | 'right' | 'rotate' | 'down' | 'drop' | 'lock' | 'advance';
export type State = {
  board: Board; piece: Piece; next: number; score: number; pieces: number; lines: number;
  status: Status; rng: number; phase: Phase; marked: number[]; message: string;
};
export const CLEAR_DELAY = 300;
export const COLLAPSE_DELAY = 180;
export const LOCK_DELAY = 420;
export const ENTRY_LOCK_DELAY = 1200;
export const fallInterval = (score:number) => Math.max(240, 950-Math.floor(score/350)*55);
export function nextSeed(seed: number): number { return (Math.imul(seed, 1664525) + 1013904223) >>> 0; }
const fragment = (seed: number) => Math.floor(seed / 4294967296 * 6);
export function initial(seed = 1729): State {
  const first = nextSeed(seed), second = nextSeed(first);
  return { board: emptyBoard(), piece: spawn(fragment(first)), next: fragment(second), score: 0, pieces: 0, lines: 0, status: 'ready', rng: second, phase:'falling', marked:[], message:'Fill an entire horizontal row to clear it.' };
}
function nextPiece(s:State):State {
  const piece=enterPiece(s.board,s.next),rng=nextSeed(s.rng);
  return {...s,piece,rng,next:fragment(rng),phase:'falling',marked:[],status:'playing',message:aboveCeiling(piece)?'Entrance blocked · move sideways':s.message};
}
function lockPiece(s:State,piece:Piece):State {
  if(aboveCeiling(piece))return {...s,piece,status:'over',message:'A fragment could not enter the chamber.'};
  const board=place(s.board,piece);
  const placed={...s,board,score:s.score+10,pieces:s.pieces+1,message:'Fragment placed.'};
  const marked=findFullRows(board);
  return marked.length?{...placed,phase:'clearing',marked,message:marked.length+' full '+(marked.length===1?'row':'rows')+'!'}:nextPiece(placed);
}
export function reducer(s: State, a: Action): State {
  if (a === 'start') return {...(s.status==='ready'?s:initial(s.rng)),status:'playing'};
  if (a === 'pause') return s.status==='playing'?{...s,status:'paused'}:s.status==='paused'?{...s,status:'playing'}:s;
  if (s.status !== 'playing') return s;
  if(s.phase==='clearing'){
    if(a!=='advance')return s;
    const count=s.marked.length;
    return {...s,board:clearRows(s.board,s.marked),score:s.score+100*count*count,lines:s.lines+count,phase:'collapse',message:count+' '+(count===1?'row':'rows')+' cleared'};
  }
  if(s.phase==='collapse'){
    return a==='advance'?nextPiece(s):s;
  }
  if (a === 'left' || a === 'right' || a==='down') {
    const piece=move(s.board,s.piece,a==='left'?-1:a==='right'?1:0,a==='down'?1:0);
    return piece===s.piece?s:{...s,piece};
  }
  if (a === 'rotate') {
    const piece=rotate(s.board,s.piece);
    return piece===s.piece?s:{...s,piece};
  }
  if(a==='drop')return lockPiece(s,drop(s.board,s.piece));
  if(a==='lock'&&move(s.board,s.piece,0,1)===s.piece)return lockPiece(s,s.piece);
  return s;
}
