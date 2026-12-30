import {describe,it,expect} from 'vitest';
import {emptyBoard,WIDTH,HEIGHT,spawn,fits,move,rotate,drop,settle} from './engine';
describe('forge engine',()=>{
 it('creates a clean chamber',()=>{const b=emptyBoard();expect(b).toHaveLength(HEIGHT);expect(b.every(r=>r.length===WIDTH&&r.every(x=>x===0))).toBe(true);});
 it('blocks movement beyond the wall',()=>{const b=emptyBoard(),p={...spawn(0),x:0};expect(move(b,p,-1,0)).toBe(p);});
 it('drops to the floor',()=>{expect(drop(emptyBoard(),spawn(0)).y).toBe(HEIGHT-1);});
 it('detects occupied squares',()=>{const b=emptyBoard(),p=spawn(0);b[p.y][p.x]=1;expect(fits(b,p)).toBe(false);});
 it('rotates a domino',()=>{expect(rotate(emptyBoard(),spawn(1)).cells).toEqual([[0,0],[0,1]]);});
 it('fuses a square without mutating the original board',()=>{const b=emptyBoard();b[12][3]=1;b[12][4]=2;const r=settle(b,{...spawn(1),y:11});expect(r.cleared).toBe(4);expect(r.board.flat().every(x=>x===0)).toBe(true);expect(b[12][3]).toBe(1);});
});
