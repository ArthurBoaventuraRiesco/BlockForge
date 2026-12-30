import {describe,it,expect} from 'vitest';
import {emptyBoard,spawn,HEIGHT,WIDTH,clearRows,findFullRows,collapseOffsets,enterPiece,aboveCeiling,place} from './engine';
import {initial,reducer} from './session';

describe('predictable row clearing',()=>{
  const nearlyFull=()=>{const board=emptyBoard();board[HEIGHT-1].fill(1);board[HEIGHT-1][3]=0;return board;};
  it('highlights a full row before clearing and delays the next piece',()=>{
    const state={...reducer(initial(),'start'),board:nearlyFull(),piece:spawn(0)};
    const locked=reducer(state,'drop');
    expect(locked.phase).toBe('clearing');
    expect(locked.marked).toEqual([HEIGHT-1]);
    expect(locked.board[HEIGHT-1].every(Boolean)).toBe(true);
    expect(locked.lines).toBe(0);
    expect(locked.next).toBe(state.next);
    expect(reducer(locked,'drop')).toBe(locked);
    const cleared=reducer(locked,'advance');
    expect(cleared.phase).toBe('collapse');
    expect(cleared.board.flat().every(v=>v===0)).toBe(true);
    expect(cleared.lines).toBe(1);
    expect(cleared.score).toBe(110);
    const resumed=reducer(cleared,'advance');
    expect(resumed.phase).toBe('falling');
    expect(resumed.piece).toEqual(spawn(state.next));
  });

  it('moves surviving rows down without breaking fragments or filling gaps',()=>{
    const board=emptyBoard();
    board[HEIGHT-2].fill(1);
    board[HEIGHT-3][2]=4;board[HEIGHT-3][3]=4;
    board[HEIGHT-1][6]=5;
    const marked=findFullRows(board);
    const cleared=clearRows(board,marked);
    expect(marked).toEqual([HEIGHT-2]);
    expect(cleared[HEIGHT-2][2]).toBe(4);
    expect(cleared[HEIGHT-2][3]).toBe(4);
    expect(cleared[HEIGHT-1][6]).toBe(5);
    expect(cleared[HEIGHT-1][2]).toBe(0);
    expect(collapseOffsets(marked)[HEIGHT-2]).toBe(1);
    expect(collapseOffsets(marked)[HEIGHT-1]).toBe(0);
    expect(board[HEIGHT-3][2]).toBe(4);
  });
  it('clears multiple non-adjacent lines and maintains the board dimensions',()=>{
    const board=emptyBoard();
    board[HEIGHT-1].fill(1);board[HEIGHT-3].fill(2);
    board[HEIGHT-2][0]=3;board[HEIGHT-4][0]=4;
    const rows=findFullRows(board),cleared=clearRows(board,rows);
    expect(rows).toEqual([HEIGHT-3,HEIGHT-1]);
    expect(cleared[HEIGHT-1][0]).toBe(3);
    expect(cleared[HEIGHT-2][0]).toBe(4);
    expect(collapseOffsets(rows)[HEIGHT-2]).toBe(2);
    expect(cleared).toHaveLength(HEIGHT);
    expect(cleared.every(r=>r.length===WIDTH)).toBe(true);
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

  it('freezes the row clear during pause',()=>{
    const board=nearlyFull();
    const locked=reducer({...reducer(initial(),'start'),board,piece:spawn(0)},'drop');
    const paused=reducer(locked,'pause');
    expect(reducer(paused,'advance')).toBe(paused);
    expect(reducer(reducer(paused,'pause'),'advance').phase).toBe('collapse');
  });
});

describe('ceiling and piece entry',()=>{
  it('allows a piece to enter above the visible field when a central stack blocks spawn',()=>{
    const b=emptyBoard();b[1][4]=4;
    const entering=enterPiece(b,4);
    expect(aboveCeiling(entering)).toBe(true);
    const initialState={...reducer(initial(),'start'),board:b,piece:{...spawn(0),x:0,y:HEIGHT-1},next:4};
    const next=reducer(initialState,'lock');
    expect(next.status).toBe('playing');
    expect(aboveCeiling(next.piece)).toBe(true);
    const shifted=reducer(reducer(next,'left'),'left');
    const landed=reducer(shifted,'drop');
    expect(landed.status).toBe('playing');
    expect(landed.pieces).toBe(2);
  });
  it('ends the game only when a fragment locks above the ceiling, without changing the board',()=>{
    const b=emptyBoard();b[0][3]=1;
    const s={...reducer(initial(),'start'),board:b,piece:enterPiece(b,0)};
    expect(aboveCeiling(s.piece)).toBe(true);
    const over=reducer(s,'lock');
    expect(over.status).toBe('over');
    expect(over.board).toBe(b);
    expect(()=>place(b,s.piece)).toThrow();
  });
});
