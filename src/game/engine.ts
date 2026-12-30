export const WIDTH = 8;
export const HEIGHT = 13;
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
  return piece.cells.every(([dx,dy]) => { const x = piece.x+dx, y = piece.y+dy; return x>=0 && x<WIDTH && y>=0 && y<HEIGHT && board[y][x]===0; });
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
  if (!fits(board,piece)) throw new Error('Cannot place overlapping fragment');
  const result=board.map(row=>row.slice());
  piece.cells.forEach(([dx,dy])=>{result[piece.y+dy][piece.x+dx]=piece.color;});
  return result;
}
// Matches are found simultaneously, including overlapping squares.
export function findFusion(board: Board): number[] {
  const marked=new Set<number>();
  for(let y=0;y<HEIGHT-1;y++) for(let x=0;x<WIDTH-1;x++) {
    if(board[y][x]&&board[y][x+1]&&board[y+1][x]&&board[y+1][x+1]){
      marked.add(y*WIDTH+x);marked.add(y*WIDTH+x+1);
      marked.add((y+1)*WIDTH+x);marked.add((y+1)*WIDTH+x+1);
    }
  }
  return [...marked].sort((a,b)=>a-b);
}
export function removeFusion(board: Board, marked: number[]): Board {
  const result=board.map(row=>row.slice());
  for(const i of marked) result[Math.floor(i/WIDTH)][i%WIDTH]=0;
  return result;
}
// Only columns touched by the fusion move, one cell per animation frame.
export function gravityStep(board: Board, marked: number[]): Board {
  const columns=new Set(marked.map(i=>i%WIDTH));
  const result=board.map(row=>row.slice());
  let moved=false;
  for(const x of columns) for(let y=HEIGHT-2;y>=0;y--){
    if(result[y][x]&&!result[y+1][x]){
      result[y+1][x]=result[y][x];result[y][x]=0;moved=true;
    }
  }
  return moved?result:board;
}
// Synchronous resolution for simulations and regression tests.
export function settle(board: Board,p: Piece): {board: Board; cleared: number} {
  let result=place(board,p), cleared=0;
  while(true){
    const marked=findFusion(result);
    if(!marked.length) return {board:result,cleared};
    cleared+=marked.length;
    result=removeFusion(result,marked);
    while(true){const next=gravityStep(result,marked);if(next===result)break;result=next;}
  }
}
