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
  for (const offset of [0,-1,1,-2,2]) {const candidate={...p,x:p.x+offset,cells:normalized};if(fits(board,candidate))return candidate;}
  return p;
}
export function drop(board: Board,p: Piece): Piece { let next=p; while(true){const moved=move(board,next,0,1);if(moved===next)return next;next=moved;} }
export function settle(board: Board,p: Piece): {board: Board; cleared: number} {
  const result=board.map(row=>row.slice());
  p.cells.forEach(([dx,dy])=>{result[p.y+dy][p.x+dx]=p.color;});
  let cleared=0;
  while(true){
    const marked=new Set<number>();
    for(let y=0;y<HEIGHT-1;y++)for(let x=0;x<WIDTH-1;x++)if(result[y][x]&&result[y][x+1]&&result[y+1][x]&&result[y+1][x+1]){marked.add(y*WIDTH+x);marked.add(y*WIDTH+x+1);marked.add((y+1)*WIDTH+x);marked.add((y+1)*WIDTH+x+1);}
    if(!marked.size) break;
    cleared+=marked.size;
    marked.forEach(i=>{result[Math.floor(i/WIDTH)][i%WIDTH]=0;});
    for(let x=0;x<WIDTH;x++){const column=result.map(row=>row[x]).filter(Boolean);for(let y=0;y<HEIGHT;y++)result[y][x]=column[y-(HEIGHT-column.length)]??0;}
  }
  return {board:result,cleared};
}
