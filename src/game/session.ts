import { emptyBoard, spawn, move, rotate, drop, settle, fits, type Board, type Piece } from './engine';
export type Status = 'ready' | 'playing' | 'paused' | 'over';
export type Action = 'start' | 'pause' | 'left' | 'right' | 'rotate' | 'down' | 'drop';
export type State = { board: Board; piece: Piece; next: number; score: number; pieces: number; fused: number; status: Status; rng: number };
// A pure, reproducible 32-bit generator keeps reducers deterministic.
export function nextSeed(seed: number): number { return (Math.imul(seed, 1664525) + 1013904223) >>> 0; }
const fragment = (seed: number) => Math.floor(seed / 4294967296 * 6);
export function initial(seed = 1729): State {
  const first = nextSeed(seed), second = nextSeed(first);
  return { board: emptyBoard(), piece: spawn(fragment(first)), next: fragment(second), score: 0, pieces: 0, fused: 0, status: 'ready', rng: second };
}
export function reducer(s: State, a: Action): State {
  if (a === 'start') return { ...initial(s.rng), status: 'playing' };
  if (a === 'pause') return s.status === 'playing' ? { ...s, status: 'paused' } : s.status === 'paused' ? { ...s, status: 'playing' } : s;
  if (s.status !== 'playing') return s;
  if (a === 'left' || a === 'right') return { ...s, piece: move(s.board, s.piece, a === 'left' ? -1 : 1, 0) };
  if (a === 'rotate') return { ...s, piece: rotate(s.board, s.piece) };
  const p = a === 'drop' ? drop(s.board, s.piece) : move(s.board, s.piece, 0, 1);
  if (a === 'down' && p !== s.piece) return { ...s, piece: p };
  const result = settle(s.board, p), piece = spawn(s.next), rng = nextSeed(s.rng);
  return { ...s, board: result.board, piece, rng, next: fragment(rng), score: s.score + 10 + result.cleared * 25, pieces: s.pieces + 1, fused: s.fused + result.cleared, status: fits(result.board, piece) ? 'playing' : 'over' };
}
