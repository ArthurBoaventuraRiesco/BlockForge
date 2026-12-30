import { emptyBoard, spawn, move, rotate, drop, place, findFusion, removeFusion, gravityStep, fits, type Board, type Piece } from './engine';
export type Status = 'ready' | 'playing' | 'paused' | 'over';
export type Phase = 'falling' | 'fusing' | 'gravity';
export type Action = 'start' | 'pause' | 'left' | 'right' | 'rotate' | 'down' | 'drop' | 'lock' | 'advance';
export type State = {
  board: Board; piece: Piece; next: number; score: number; pieces: number; fused: number;
  status: Status; rng: number; phase: Phase; marked: number[]; chain: number; message: string;
};
export const FUSION_DELAY = 400;
export const GRAVITY_DELAY = 85;
export const LOCK_DELAY = 420;
export const fallInterval = (score:number) => Math.max(240, 950-Math.floor(score/350)*55);
export function nextSeed(seed: number): number { return (Math.imul(seed, 1664525) + 1013904223) >>> 0; }
const fragment = (seed: number) => Math.floor(seed / 4294967296 * 6);
export function initial(seed = 1729): State {
  const first = nextSeed(seed), second = nextSeed(first);
  return { board: emptyBoard(), piece: spawn(fragment(first)), next: fragment(second), score: 0, pieces: 0, fused: 0, status: 'ready', rng: second, phase:'falling', marked:[], chain:0, message:'Form a solid 2 × 2 square to fuse it.' };
}
function nextPiece(s:State):State {
  const piece=spawn(s.next),rng=nextSeed(s.rng);
  return {...s,piece,rng,next:fragment(rng),phase:'falling',marked:[],status:fits(s.board,piece)?'playing':'over'};
}
function previewFusion(s: State, marked: number[]): State {
  return {...s,phase:'fusing',marked,chain:s.chain+1,message:'Fusion: '+marked.length+' cells'+(s.chain?' · chain '+(s.chain+1):'')};
}
function lockPiece(s:State,piece:Piece):State {
  const board=place(s.board,piece);
  const placed={...s,board,score:s.score+10,pieces:s.pieces+1,chain:0,message:'Fragment placed.'};
  const marked=findFusion(board);
  return marked.length?previewFusion(placed,marked):nextPiece(placed);
}
export function reducer(s: State, a: Action): State {
  if (a === 'start') return {...(s.status==='ready'?s:initial(s.rng)),status:'playing'};
  if (a === 'pause') return s.status==='playing'?{...s,status:'paused'}:s.status==='paused'?{...s,status:'playing'}:s;
  if (s.status !== 'playing') return s;
  if (s.phase==='fusing') {
    if(a!=='advance')return s;
    return {...s,board:removeFusion(s.board,s.marked),score:s.score+s.marked.length*25,fused:s.fused+s.marked.length,phase:'gravity',message:'Fused '+s.marked.length+' cells · settling'};
  }
  if(s.phase==='gravity'){
    if(a!=='advance')return s;
    const board=gravityStep(s.board,s.marked);
    if(board!==s.board)return {...s,board};
    const marked=findFusion(board);
    return marked.length?previewFusion(s,marked):nextPiece({...s,message:'Fusion complete'});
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
