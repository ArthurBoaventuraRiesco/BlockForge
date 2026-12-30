import {describe,it,expect} from 'vitest';
import {emptyBoard,spawn,HEIGHT,WIDTH,gravityStep,findFusion,removeFusion} from './engine';
import {initial,reducer} from './session';

describe('visible and predictable game flow',()=>{
  it('highlights squares before deleting any cells or advancing the preview',()=>{
    const board=emptyBoard();
    board[HEIGHT-1][3]=1;
    board[HEIGHT-1][4]=2;
    const state={...reducer(initial(),'start'),board,piece:spawn(1)};
    const locked=reducer(state,'drop');
    expect(locked.phase).toBe('fusing');
    expect(locked.marked).toHaveLength(4);
    expect(locked.board.flat().filter(Boolean)).toHaveLength(4);
    expect(locked.fused).toBe(0);
    expect(locked.next).toBe(state.next);
    expect(reducer(locked,'drop')).toBe(locked);
    const cleared=reducer(locked,'advance');
    expect(cleared.phase).toBe('gravity');
    expect(cleared.board.flat().every(v=>v===0)).toBe(true);
    expect(cleared.fused).toBe(4);
    expect(cleared.score).toBe(110);
    const resumed=reducer(cleared,'advance');
    expect(resumed.phase).toBe('falling');
    expect(resumed.piece).toEqual(spawn(state.next));
  });

  it('moves only affected columns one cell at a time',()=>{
    const board=emptyBoard();
    board[10][2]=1;board[10][3]=1;
    board[11][2]=1;board[11][3]=1;
    board[7][2]=4;
    board[5][6]=5;
    const marked=findFusion(board);
    const cleared=removeFusion(board,marked);
    const step=gravityStep(cleared,marked);
    expect(step[8][2]).toBe(4);
    expect(step[7][2]).toBe(0);
    expect(step[5][6]).toBe(5);
    expect(step[6][6]).toBe(0);
    expect(board[7][2]).toBe(4);
    expect(marked).toEqual([10*WIDTH+2,10*WIDTH+3,11*WIDTH+2,11*WIDTH+3]);
  });

  it('does not instantly lock a piece on a blocked down action',()=>{
    const state={...reducer(initial(),'start'),piece:{...spawn(0),y:HEIGHT-1}};
    expect(reducer(state,'down')).toBe(state);
    const shifted=reducer(state,'left');
    expect(shifted.piece.x).toBe(state.piece.x-1);
    const locked=reducer(shifted,'lock');
    expect(locked.pieces).toBe(1);
    expect(locked.board[HEIGHT-1][shifted.piece.x]).toBe(shifted.piece.color);
  });

  it('preserves the first preview and delays only when needed',()=>{
    const ready=initial(42);
    const started=reducer(ready,'start');
    expect(started.piece).toEqual(ready.piece);
    expect(started.next).toBe(ready.next);
    expect(reducer(started,'lock')).toBe(started);
  });

  it('freezes the fusion during pause',()=>{
    const board=emptyBoard(); board[12][3]=1;board[12][4]=1;
    const locked=reducer({...reducer(initial(),'start'),board,piece:spawn(1)},'drop');
    const paused=reducer(locked,'pause');
    expect(reducer(paused,'advance')).toBe(paused);
    expect(reducer(reducer(paused,'pause'),'advance').phase).toBe('gravity');
  });
});
