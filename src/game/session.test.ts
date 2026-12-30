import {describe,it,expect} from 'vitest';
import {initial,reducer,nextSeed,type Action} from './session';
describe('session reducer',()=>{
 it('replays identical actions with identical seed',()=>{const actions:Action[]=['start','left','rotate','drop','right','drop','down']; const play=()=>actions.reduce(reducer,initial(42));expect(play()).toEqual(play());});
 it('ignores moves while ready or paused',()=>{const ready=initial();expect(reducer(ready,'left')).toBe(ready);const playing=reducer(ready,'start');const paused=reducer(playing,'pause');expect(reducer(paused,'drop')).toBe(paused);expect(reducer(paused,'pause').status).toBe('playing');});
 it('generates a reproducible unsigned seed',()=>{expect(nextSeed(42)).toBe(1083814273);expect(nextSeed(42)).toBe(nextSeed(42));});
 it('scores a placed piece and advances the preview',()=>{const game=reducer(initial(),'start');const next=reducer(game,'drop');expect(next.score).toBeGreaterThanOrEqual(10);expect(next.rng).not.toBe(game.rng);});
});
