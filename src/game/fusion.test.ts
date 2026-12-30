import {it,expect} from 'vitest';
import {emptyBoard,spawn,settle,drop,HEIGHT} from './engine';
import {initial,reducer} from './session';
it('counts overlapping fusion cells only once',()=>{const b=emptyBoard();b[HEIGHT-1][3]=1;b[HEIGHT-1][4]=2;b[HEIGHT-1][5]=3;const r=settle(b,{...spawn(3),y:HEIGHT-2});expect(r.cleared).toBe(6);expect(r.board.flat().every(x=>x===0)).toBe(true);});
it('lands without mutating either argument',()=>{const b=emptyBoard(),p=spawn(3);const before=JSON.stringify([b,p]);const landed=drop(b,p);expect(landed.y).toBe(HEIGHT-1);expect(JSON.stringify([b,p])).toBe(before);});
it('counts placement and resets statistics on restart',()=>{const active=reducer(initial(7),'start');const result=reducer(active,'drop');expect(result.pieces).toBe(1);expect(result.fused).toBeGreaterThanOrEqual(0);const fresh=reducer(result,'start');expect(fresh.pieces).toBe(0);expect(fresh.score).toBe(0);});
