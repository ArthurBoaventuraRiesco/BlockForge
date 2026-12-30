import {it,expect} from 'vitest';
import {readBest,saveBest} from './records';
it('preserves the highest valid score',()=>{let record:string|null=null;const storage={getItem:()=>record,setItem:(_k:string,v:string)=>{record=v;}};expect(readBest(storage)).toBe(0);expect(saveBest(storage,90)).toBe(90);expect(saveBest(storage,30)).toBe(90);record='corrupt';expect(readBest(storage)).toBe(0);});
