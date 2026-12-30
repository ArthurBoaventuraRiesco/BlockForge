export const WIDTH = 8;
export const HEIGHT = 13;
export const ENTRY_BUFFER = 3;
export type Point = readonly [number, number];
export type Board = number[][];
export type Piece = { cells: Point[]; x: number; y: number; color: number };
const shapes: Point[][] = [[[0,0]],[[0,0],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[1,0],[1,1],[2,1]]];
export const emptyBoard = (): Board => Array.from({length: HEIGHT}, () => Array<number>(WIDTH).fill(0));
export function spawn(index: number): Piece {
  const n = ((index % shapes.length) + shapes.length) % shapes.length;
  return {cells: shapes[n].slice(), x: 3, y: 0, color: n + 1};
}
export function fits(board: Board, piece: Piece): boolean {
  return piece.cells.every(([dx,dy]) => { const x = piece.x+dx, y = piece.y+dy; return x>=0 && x<WIDTH && y>=-ENTRY_BUFFER && y<HEIGHT && (y<0 || board[y][x]===0); });
}
export const aboveCeiling=(piece:Piece):boolean=>piece.cells.some(([,y])=>piece.y+y<0);
// If the usual entrance is obstructed, allow the player to steer above the visible board.
export function enterPiece(board:Board,index:number):Piece {
  const piece=spawn(index);
  for(let y=0;y>=-ENTRY_BUFFER;y--){
    const candidate={...piece,y};
    if(fits(board,candidate))return candidate;
  }
  return {...piece,y:-ENTRY_BUFFER};
}
export function move(board: Board, p: Piece, dx: number, dy: number): Piece {
  const candidate = {...p,x:p.x+dx,y:p.y+dy}; return fits(board,candidate)?candidate:p;
}
export function rotate(board: Board,p: Piece): Piece {
  const cells = p.cells.map(([x,y]):Point => [-y,x]);
  const minX=Math.min(...cells.map(c=>c[0])), minY=Math.min(...cells.map(c=>c[1]));
  const normalized=cells.map(([x,y]):Point=>[x-minX,y-minY]);
  for (const offset of [0,-1,1,-2,2]) {
    const candidate={...p,x:p.x+offset,cells:normalized};
    if(fits(board,candidate))return candidate;
  }
  return p;
}
export function drop(board: Board,p: Piece): Piece {
  let next=p;
  while(true){const moved=move(board,next,0,1);if(moved===next)return next;next=moved;}
}
export function place(board: Board, piece: Piece): Board {
  if (!fits(board,piece)||aboveCeiling(piece)) throw new Error('Cannot place an overlapping or off-board fragment');
  const result=board.map(row=>row.slice());
  piece.cells.forEach(([dx,dy])=>{result[piece.y+dy][piece.x+dx]=piece.color;});
  return result;
}
// Only full horizontal rows are cleared; all surviving rows keep their shape.
export function findFullRows(board: Board): number[] {
  return board.flatMap((row,y)=>row.every(cell=>cell!==0)?[y]:[]);
}
export function clearRows(board: Board, rows: number[]): Board {
  const removed=new Set(rows);
  const remaining=board.filter((_,y)=>!removed.has(y)).map(row=>row.slice());
  return [...Array.from({length:HEIGHT-remaining.length},()=>Array<number>(WIDTH).fill(0)),...remaining];
}
// Distance each surviving row moved, indexed by its destination row.
export function collapseOffsets(rows: number[]): number[] {
  const removed=new Set(rows), offsets=Array<number>(HEIGHT).fill(0);
  let destination=HEIGHT-1;
  for(let source=HEIGHT-1;source>=0;source--){
    if(removed.has(source))continue;
    offsets[destination]=destination-source;
    destination--;
  }
  return offsets;
}
export function settle(board: Board,p: Piece): {board: Board; cleared: number} {
  const placed=place(board,p), rows=findFullRows(placed);
  return {board:clearRows(placed,rows),cleared:rows.length};
}
