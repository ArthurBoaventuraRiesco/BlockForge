import {it,expect} from 'vitest';
import {emptyBoard,spawn,settle,drop,HEIGHT} from './engine';
import {initial,reducer} from './session';
it('does not remove a filled 2 × 2 square',()=>{const b=emptyBoard();b[HEIGHT-1][3]=1;b[HEIGHT-1][4]=2;const r=settle(b,{...spawn(1),y:HEIGHT-2});expect(r.cleared).toBe(0);expect(r.board.flat().filter(Boolean)).toHaveLength(4);});
it('lands without mutating either argument',()=>{const b=emptyBoard(),p=spawn(3);const before=JSON.stringify([b,p]);const landed=drop(b,p);expect(landed.y).toBe(HEIGHT-1);expect(JSON.stringify([b,p])).toBe(before);});
it('counts placement and resets statistics on restart',()=>{const active=reducer(initial(7),'start');const result=reducer(active,'drop');expect(result.pieces).toBe(1);expect(result.lines).toBeGreaterThanOrEqual(0);const fresh=reducer(result,'start');expect(fresh.pieces).toBe(0);expect(fresh.score).toBe(0);});
