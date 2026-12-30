import {useEffect,useReducer} from 'react';
import {emptyBoard,spawn,move,rotate,drop,settle,fits,WIDTH,HEIGHT,type Board,type Piece} from './game/engine';
type State={board:Board;piece:Piece;next:number;score:number;status:'ready'|'playing'|'paused'|'over'};
type Action='start'|'pause'|'left'|'right'|'rotate'|'down'|'drop';
const random=()=>Math.floor(Math.random()*6);
const initial=():State=>({board:emptyBoard(),piece:spawn(random()),next:random(),score:0,status:'ready'});
function reducer(s:State,a:Action):State{
 if(a==='start')return {...initial(),status:'playing'};
 if(a==='pause')return s.status==='playing'?{...s,status:'paused'}:s.status==='paused'?{...s,status:'playing'}:s;
 if(s.status!=='playing')return s;
 if(a==='left'||a==='right')return {...s,piece:move(s.board,s.piece,a==='left'?-1:1,0)};
 if(a==='rotate')return {...s,piece:rotate(s.board,s.piece)};
 const p=a==='drop'?drop(s.board,s.piece):move(s.board,s.piece,0,1);
 if(a==='down'&&p!==s.piece)return {...s,piece:p};
 const result=settle(s.board,p),piece=spawn(s.next);
 return {...s,board:result.board,piece,next:random(),score:s.score+10+result.cleared*25,status:fits(result.board,piece)?'playing':'over'};
}
export function App(){
 const [s,dispatch]=useReducer(reducer,undefined,initial);
 useEffect(()=>{if(s.status!=='playing')return;const id=window.setInterval(()=>dispatch('down'),Math.max(160,800-Math.floor(s.score/300)*60));return()=>window.clearInterval(id);},[s.status,s.score]);
 useEffect(()=>{const keys:Record<string,Action>={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',' ':'drop',p:'pause',Escape:'pause'};const handle=(e:KeyboardEvent)=>{if(e.target instanceof HTMLButtonElement&&e.key==='Enter')return;const a=keys[e.key];if(a){e.preventDefault();dispatch(a);}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle);},[]);
 const active=new Map(s.status==='over'||s.status==='ready'?[]:s.piece.cells.map(([x,y])=>[(y+s.piece.y)*WIDTH+x+s.piece.x,s.piece.color]));
 return <main><header><div className="brand"><span className="mark">◆</span> BLOCKFORGE</div><span className="version">v0.1.0</span></header><section className="layout"><aside><p className="eyebrow">THE FORGE</p><h1>Shape the chaos.</h1><p>Drop fragments and fuse any solid 2 × 2 square. Keep the chamber clear as the heat rises.</p><section className="stats"><label>Score</label><strong>{s.score.toLocaleString()}</strong><label>Heat</label><strong>{1+Math.floor(s.score/300)}</strong></section><button onClick={()=>dispatch('start')}>{s.status==='ready'?'Start forging':'Restart'}</button><button className="outline" disabled={s.status==='ready'||s.status==='over'} onClick={()=>dispatch('pause')}>{s.status==='paused'?'Resume':'Pause'}</button></aside><section className="chamber"><div className="board" style={{gridTemplateColumns:'repeat('+WIDTH+',1fr)',gridTemplateRows:'repeat('+HEIGHT+',1fr)'}} role="img" aria-label="Forge chamber">{s.board.flat().map((cell,i)=><div key={i} className={'tile c'+(active.get(i)??cell)}/>)}</div>{s.status!=='playing'&&<div className="overlay"><strong>{s.status==='over'?'Chamber full':s.status==='paused'?'Paused':'Ready to forge?'}</strong><button onClick={()=>dispatch(s.status==='paused'?'pause':'start')}>{s.status==='paused'?'Resume':'Start'}</button></div>}</section><aside className="controls"><p className="eyebrow">UP NEXT</p><div className="preview">{Array.from({length:9},(_,i)=><div className={'tile c'+(spawn(s.next).cells.some(([x,y])=>y*3+x===i)?spawn(s.next).color:0)} key={i}/>)}</div><p className="eyebrow">CONTROLS</p><div className="keypad">{([['←','left'],['↻','rotate'],['→','right'],['↓','down'],['DROP','drop']] as const).map(([label,a])=><button key={a} className="outline" onClick={()=>dispatch(a)} aria-label={a}>{label}</button>)}</div><p className="small">Arrow keys to shift, rotate or descend. Space to drop. P to pause.</p></aside></section></main>;
}
