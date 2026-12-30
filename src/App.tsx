import {useEffect,useReducer,useState,useRef} from 'react';
import {spawn,move,drop,WIDTH,HEIGHT,collapseOffsets,aboveCeiling} from './game/engine';
import {readBest,saveBest} from './game/records';
import {initial,reducer,type Action,fallInterval,CLEAR_DELAY,COLLAPSE_DELAY,LOCK_DELAY,ENTRY_LOCK_DELAY} from './game/session';

export function App(){
  const [s,dispatch]=useReducer(reducer,1729,initial);
  const chamberRef=useRef<HTMLDivElement>(null);
  const playing=s.status==='playing';
  const falling=s.phase==='falling';
  const active=playing&&falling;
  const grounded=active&&move(s.board,s.piece,0,1)===s.piece;
  const [best,setBest]=useState(()=>{try{return readBest(window.localStorage);}catch{return 0;}});
  useEffect(()=>{if(playing)chamberRef.current?.focus();},[playing]);
  useEffect(()=>{const pause=()=>{if(playing)dispatch('pause');};window.addEventListener('blur',pause);return()=>window.removeEventListener('blur',pause);},[playing]);
  useEffect(()=>{if(s.score>best){try{setBest(saveBest(window.localStorage,s.score));}catch{setBest(s.score);}}},[s.score,best]);
  useEffect(()=>{
    if(!active)return;
    const timer=window.setInterval(()=>dispatch('down'),fallInterval(s.score));
    return()=>window.clearInterval(timer);
  },[active,s.score]);
  useEffect(()=>{
    if(!grounded)return;
    const timer=window.setTimeout(()=>dispatch('lock'),aboveCeiling(s.piece)?ENTRY_LOCK_DELAY:LOCK_DELAY);
    return()=>window.clearTimeout(timer);
  },[grounded,s.piece,s.board]);
  useEffect(()=>{
    if(!playing||falling)return;
    const timer=window.setTimeout(()=>dispatch('advance'),s.phase==='clearing'?CLEAR_DELAY:COLLAPSE_DELAY);
    return()=>window.clearTimeout(timer);
  },[playing,falling,s.phase,s.board]);
  useEffect(()=>{
    const keys:Record<string,Action>={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',' ':'drop',p:'pause',Escape:'pause'};
    const handle=(e:KeyboardEvent)=>{
      if(e.target instanceof HTMLButtonElement&&(e.key==='Enter'||e.key===' '))return;
      if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;
      const a=keys[e.key];
      if(a){e.preventDefault();if(e.repeat&&(a==='drop'||a==='pause'||a==='rotate'))return;dispatch(a);}
    };
    window.addEventListener('keydown',handle);
    return()=>window.removeEventListener('keydown',handle);
  },[]);
  const ghost=active?drop(s.board,s.piece):null;
  const projected=new Set(ghost?.cells.filter(([,y])=>y+ghost.y>=0).map(([x,y])=>(y+ghost.y)*WIDTH+x+ghost.x)??[]);
  const marked=new Set(s.phase==='clearing'?s.marked:[]);
  const offsets=s.phase==='collapse'?collapseOffsets(s.marked):[];
  const nextPiece=spawn(s.next);
  const showActive=falling&&(playing||s.status==='paused');
  const grid={gridTemplateColumns:'repeat('+WIDTH+',1fr)',gridTemplateRows:'repeat('+HEIGHT+',1fr)'};
  const overlay=s.status==='ready'||s.status==='paused'||s.status==='over';
  return <main>
    <header><div className="brand"><span className="mark" aria-hidden="true">◈</span><span>BlockForge <small>Aero</small></span></div><span className="version">v0.5.0</span></header>
    <section className="layout">
      <aside className="panel overview"><h1>Build your horizon.</h1><p className="intro">Fill complete rows to clear the field and keep the pieces falling.</p>
        <section className="stats"><label>Score</label><strong className="score-pulse" key={s.score}>{s.score.toLocaleString()}</strong><label>Personal best</label><strong>{best.toLocaleString()}</strong><label>Pieces</label><strong>{s.pieces}</strong><label>Rows cleared</label><strong>{s.lines}</strong><label>Level</label><strong>{1+Math.floor(s.score/350)}</strong></section>
        <button onClick={()=>dispatch('start')}>{s.status==='ready'?'Start game':'Restart'}</button><button className="outline" disabled={s.status==='ready'||s.status==='over'} onClick={()=>dispatch('pause')}>{s.status==='paused'?'Resume':'Pause'}</button>
      </aside>
      <section className="field">
        <div className="field-heading"><span className="led" aria-hidden="true"/> Playfield <span className="dimensions">{WIDTH} × {HEIGHT}</span></div>
        <div className="chamber">
          <div className="board" style={grid} ref={chamberRef} tabIndex={0} role="img" aria-label="Forge chamber">
            {s.board.flat().map((cell,i)=><div key={i} className={'tile c'+cell+(!cell&&projected.has(i)?' ghost':'')+(marked.has(Math.floor(i/WIDTH))?' clearing':'')+(cell&&offsets[Math.floor(i/WIDTH)]?' collapsing':'')} style={cell&&offsets[Math.floor(i/WIDTH)]?{animationName:'row-drop', '--row-distance':offsets[Math.floor(i/WIDTH)]} as React.CSSProperties:undefined}/>)}
            {showActive&&<div className="piece-layer" key={s.pieces} style={{...grid,transform:'translate('+s.piece.x*100/WIDTH+'%,'+s.piece.y*100/HEIGHT+'%)'}}>
              {s.piece.cells.map(([x,y],i)=><div key={i} className={'tile active c'+s.piece.color} style={{gridColumn:x+1,gridRow:y+1}}/>)}
            </div>}
          </div>
          {overlay&&<div className="overlay"><strong role="status">{s.status==='over'?'Game over':s.status==='paused'?'Paused':'Ready to play?'}</strong><p>{s.status==='over'?'The next piece could not enter the field.':s.status==='paused'?'Take a breather.':'Complete horizontal rows to score.'}</p><button onClick={()=>dispatch(s.status==='paused'?'pause':'start')}>{s.status==='paused'?'Resume':'Start'}</button></div>}
        </div>
        <p className={'forge-status '+(s.phase==='clearing'?'hot':'')} role="status">{active&&grounded?(aboveCeiling(s.piece)?'Entrance blocked · move sideways':'Landed · adjust or drop'):s.message}</p>
      </section>
      <aside className="panel controls"><p className="eyebrow">UP NEXT</p><div className="preview">{Array.from({length:9},(_,i)=><div className={'tile c'+(nextPiece.cells.some(([x,y])=>y*3+x===i)?nextPiece.color:0)} key={i}/>)}</div>
        <p className="eyebrow">CONTROLS</p><div className="keypad">{([['←','left'],['↻','rotate'],['→','right'],['↓','down'],['DROP','drop']] as const).map(([label,a])=><button key={a} className="outline" disabled={!active} onClick={()=>dispatch(a)} aria-label={a}>{label}</button>)}</div><p className="small">Arrow keys to shift, rotate or descend. Space to drop. P to pause.</p>
      </aside>
    </section>
  </main>;
}
