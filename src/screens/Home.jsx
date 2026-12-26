import {useEffect,useState,useRef} from 'react';
import {FocusClock} from '../components/FocusClock.jsx';
import {useStore} from '../lib/personal.jsx';
import {dayKey} from '../lib/score.js';
import {personalPause} from '../lib/pocket.js';
import {guides} from '../data/guides.js';
import {Link} from '../lib/router.jsx';
import {breaks,lengthLabel,time,evidence} from '../lib/pocket.js';
import {Icon,TabBar,Wordmark} from '../components/ui.jsx';
import Valley from '../components/Valley.jsx';
import {Library,References,Credit} from './Library.jsx';
import {beep,buzz,hush,say,unlockAudio} from '../lib/coach.js';
import {Finder} from '../components/Workbench.jsx';

function Row({to,icon,title,sub}) {
  return <Link className="pRow" to={to}><Icon name={icon}/><span>{title}{sub&&<small>{sub}</small>}</span><Icon name="next" size={17}/></Link>;
}
function Sheet({title,close,children}) {
  const ref=useRef(),start=useRef(null);
  useEffect(()=>{
    const d=ref.current;
    d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=prev;d.close();};
  },[]);
  return <dialog ref={ref} className="pSheet" aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current && e.clientY<ref.current.getBoundingClientRect().top)close()}}>
    <header onPointerDown={e=>{start.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(start.current!==null)ref.current.style.transform='translateY('+Math.max(0,e.clientY-start.current)+'px)'}}
      onPointerCancel={()=>{start.current=null;ref.current.style.transform=''}}
      onPointerUp={e=>{if(start.current!==null && e.clientY-start.current>75)close();start.current=null;ref.current.style.transform=''}}>
      <h2>{title}</h2><button aria-label="Close sheet" onPointerDown={e=>e.stopPropagation()} onClick={close}><Icon name="close"/></button>
    </header>
    {children}
  </dialog>;
}
function Slider({run}){
  const [x,set]=useState(0);
  const origin=useRef(null),pressed=useRef(null);
  return <button className="push" style={{'--drag':x+'px'}} onPointerDown={e=>{
    pressed.current=origin.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);
  }} onPointerMove={e=>{
    if(origin.current!==null)set(Math.min(e.currentTarget.clientWidth-58,Math.max(0,e.clientX-origin.current)));
  }} onPointerCancel={()=>{origin.current=null;set(0)}} onPointerUp={e=>{
    const d=e.clientX-origin.current;
    origin.current=null;set(0);
    if(d>e.currentTarget.clientWidth*.68)run();
  }} onClick={e=>{
    if(e.detail===0 || pressed.current===null || Math.abs(e.clientX-pressed.current)<9)run();
    pressed.current=null;
  }}>
    <span><Icon name="arrow" size={22}/></span>Slide or tap to start
  </button>
}

function Rating({value,set,label}){
  return <div className="rating"><div className="pLine"><b>{label}</b><b>{value===null?'Optional':value+'/10'}</b></div>
    <div className="pLine adjust"><button aria-label="Decrease discomfort" onClick={()=>set(Math.max(0,(value??0)-1))}>−</button><input type="range" min="0" max="10" value={value??0} aria-label={label} onChange={e=>set(+e.target.value)} onPointerUp={e=>set(+e.currentTarget.value)}/><button aria-label="Increase discomfort" onClick={()=>set(Math.min(10,(value??0)+1))}>+</button></div>
    <div className="pLine"><button onClick={()=>set(0)}>0 · None</button><button onClick={()=>set(null)}>Skip rating</button><button onClick={()=>set(10)}>10 · Worst</button></div>
  </div>;
}
function Session({index,close}) {
  const item=breaks[index];
  const {s,actions}=useStore();
  const [phase,change]=useState('ready'),[before,rate]=useState(null),[after,report]=useState(null);
  const [left,tick]=useState(item.seconds),[quiet,mute]=useState(s.settings.voice===false);
  const deadline=useRef(0),record=useRef(null);
  const running=phase==='run',end=phase==='end';
  const finish=()=>{
    if(record.current)return;
    const at=Date.now();record.current=at;
    actions.logPocket({at,date:dayKey(),title:item.title,seconds:item.seconds,before,after:null});
    change('end');hush();
    if(!quiet)beep('done');
    if(s.settings.haptics)buzz([90,70,90]);
  };
  useEffect(()=>{
    if(!running)return;
    const id=setInterval(()=>{
      const n=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));
      tick(n);if(!n)finish();
    },200);
    return ()=>clearInterval(id);
  },[running,quiet]);
  useEffect(()=>()=>hush(),[]);
  function start(){
    if(running){hush();change('pause');return}
    if(!quiet){unlockAudio();if(phase==='ready')say(item.cue)}
    deadline.current=Date.now()+left*1000;
    change('run');
  }
  function exit(){
    if(end)actions.ratePocket(record.current,after);else if(before>=7)actions.pause();
    close();
  }
  useEffect(()=>{
    const key=e=>{
      if(before<7 && e.code==='Space' && !e.repeat && !['BUTTON','INPUT','A'].includes(e.target.tagName)&&!end){
        e.preventDefault();start();
      }
    };
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
  });
  const severe=before>=7;
  useEffect(()=>{
    if(!running || !navigator.wakeLock)return;
    let active=true,lock;
    navigator.wakeLock.request('screen').then(l=>{if(active)lock=l;else l.release()}).catch(()=>{});
    return ()=>{active=false;lock?.release()};
  },[running]);
  return <Sheet title={end?'Break complete':item.title} close={exit}>
    {phase==='ready'?<>
      <div className="pLine"><b>{lengthLabel(item.seconds)} · {item.label}</b><button className="soundToggle" aria-pressed={!quiet} onClick={()=>{actions.setSetting('voice',quiet);mute(!quiet)}}><Icon name={quiet?'mute':'sound'} size={18}/>{quiet?'Silent':'Voice on'}</button></div>
      <p>{item.cue}</p>
      <details className="checkRefs"><summary>Sources and background</summary>
        <References item={guides[index]}/>
      </details>
      <div className="sessionCaution">{guides[index].limit}</div>
      <Rating value={before} set={rate} label="Discomfort now"/>
      <div className="pNote">{severe?'You selected 7/10 or above. This app pauses here as a precaution. Seek medical advice before exercising.':'Only start if comfortable. Stop if symptoms worsen. Seek medical advice for new, severe or unexplained symptoms.'} <Link to="/checkin">Safety check</Link></div>
      {severe?<Link to="/checkin" className="pPrimary">Pause and review symptoms</Link>:<Slider run={start}/>}
    </>:end?<>
      <p>{item.title} · {lengthLabel(item.seconds)} logged</p>
      <Rating value={after} set={report} label="Discomfort after"/>
      <p aria-live="polite">{after>=7 || (after!=null&&before!=null&&after>before)?'Stop here. If symptoms are severe or worsening, seek medical advice.':before!=null&&after!=null?(before===after?'Same as before.':(before-after)+(before-after===1?' point lower than before.':' points lower than before.')):'Your rating is optional.'}</p>
      <button className="pPrimary" onClick={exit}>Done</button>
      <Link to="/journal" onClick={exit} className="pQuiet">Review my week</Link>
    </>:<>
      <div className="pScene"><Valley index={index%4}/><strong role="timer">{time(left)}</strong></div>
      <p>{item.cue}</p>
      <button className="soundToggle" onClick={()=>{if(!quiet)hush();else unlockAudio();actions.setSetting("voice",quiet);mute(!quiet)}}><Icon name={quiet?"mute":"sound"}/>{quiet?"Enable sound":"Mute"}</button>
      <small>{quiet?'Sound is off.':item.tip}</small>
      <button className="pPrimary" onClick={start}>{running?'Pause':'Resume'}</button>
      <button className="pQuiet" onClick={close}>End without logging</button>
    </>}
  </Sheet>;
}

function Deck({open}) {
  const {s}=useStore();
  const order=breaks.map((_,i)=>i);
  const first=s.settings.preferred||0;
  if(order.includes(first))order.unshift(...order.splice(first,1));
  const rail=useRef();
  const [selected,set]=useState(0);
  const select=i=>rail.current.children[i]?.scrollIntoView({block:'nearest',inline:'center',behavior:s.settings.still||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  return <>
    <div className="pLine"><h2>Choose a break</h2><span className="swipeHint">Swipe or use arrows</span></div>
    <div className="rail" ref={rail} role="region" aria-label="Desk breaks" onScroll={e=>{
      const r=e.currentTarget;
      set(Math.max(0,Math.min(order.length-1,Math.round(r.scrollLeft/(r.children[1].offsetLeft-r.children[0].offsetLeft)))));
    }} onKeyDown={e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();const i=Math.max(0,Math.min(order.length-1,selected+(e.key==='ArrowLeft'?-1:1)));
        rail.current.children[i].focus({preventScroll:true});select(i);
      }
    }}>
      {order.map(i=>breaks[i]).map((b,i)=><button key={b.title} className="postcard" onClick={()=>open(order[i])} onFocus={e=>{if(e.target.matches(':focus-visible'))select(i)}}>
        <Valley index={order[i]%4}/><span className="pCaption"><small>{lengthLabel(b.seconds)} · {b.label}</small><strong>{b.title}</strong></span><span className="pPlay"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/></svg></span>
      </button>)}
    </div>
    <div className="pLine deckControls">
      <button aria-label="Previous break" disabled={!selected} onClick={()=>select(selected-1)}><Icon name="back"/></button>
      <span aria-live="polite">{breaks[order[selected]].intro}</span>
      <button aria-label="Next break" disabled={selected===order.length-1} onClick={()=>select(selected+1)}><Icon name="next"/></button>
    </div>
  </>;
}
function Journal(){
  const {s,toast}=useStore();
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return dayKey(d)});
  const [day,choose]=useState(days[6]),[copy,show]=useState(false);
  const logs=(s.pocket||[]).filter(l=>days.includes(l.date));
  const recent=logs.filter(l=>l.date===day).reverse();
  const total=logs.reduce((a,l)=>a+l.seconds,0);
  const paired=logs.filter(l=>l.before!=null&&l.after!=null);
  const line=l=>new Date(l.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+' · '+l.title+' · '+lengthLabel(l.seconds);
  const result=l=>'Discomfort '+(l.before??'—')+' → '+(l.after??'—')+' / 10';
  const summary=['Ctrl+Move · My last seven days',days[0]+' to '+days[6],logs.length+(logs.length===1?' guided break · ':' guided breaks · ')+time(total)+' (min:sec)',...logs.map(l=>l.date+' '+line(l)+' · '+result(l))].join('\n');
  return <>
    <h1>My week</h1>
    <div className="pSummary"><strong>{time(total)}</strong> min:sec <p>{logs.length} guided {logs.length===1?"break":"breaks"} in the last 7 days</p>
      <div className="pWeek">{days.map(d=><button key={d} aria-label={d} aria-pressed={d===day} onClick={()=>choose(d)}>{new Date(d+'T12:00').toLocaleDateString('en',{weekday:'short'}).slice(0,2)}<b>{+d.slice(-2)}</b><i style={{opacity:logs.some(l=>l.date===d)?1:0}}/></button>)}</div>
    </div>
    <h2>{day===days[6]?'Today':new Date(day+'T12:00').toLocaleDateString(undefined,{month:'long',day:'numeric'})}</h2>
    {recent.length?recent.map(l=><div className="pRecord" key={l.at}><b>{line(l)}</b><p>{result(l)}</p></div>):<p>No guided breaks logged for this day.</p>}
    {paired.length>1&&<div className="pNote">{paired.filter(l=>l.after<l.before).length} of {paired.length} paired ratings were lower after a break. Many things can affect these ratings.</div>}
    {!!logs.length&&<button className="pPrimary" onClick={()=>show(!copy)}>{copy?'Hide summary':'Prepare summary for my physio'}</button>}
    {copy&&<><textarea readOnly aria-label="Weekly summary" rows={6} value={summary} onFocus={e=>e.target.select()}/><button className="pQuiet" onClick={async()=>{try{await navigator.clipboard.writeText(summary);toast('Summary copied')}catch{toast('Select the summary and copy it manually')}}}>Copy summary</button></>}
    <h2>My notes for this day</h2>
    {!s.painLogs.some(l=>l.date===day)&&!s.checkins.some(l=>l.date===day)&&<p>No pain logs or body check-ins recorded.</p>}
    {s.painLogs.filter(l=>l.date===day).map(l=><section key={l.at} className="pRecord">{l.zones.join(', ')} · Pain {l.pain}/10 · Comfort {l.comfort}/10</section>)}
    {s.checkins.filter(l=>l.date===day).map(l=><section key={l.at} className="pRecord">Weekly symptoms · {Object.entries(l.regions).filter(([,v])=>v.d7).map(([k,v])=>k+' '+v.sev+'/10').join(', ')||'None selected'}</section>)}
    <Row to="/track" title="Log pain on the body map" icon="track"/>
    <p>The summary includes guided breaks only. No information is sent automatically. This edition keeps up to 365 breaks. <Link to="/profile">Storage settings</Link></p>
  </>;
}

function Sources(){
  return <><h1>Behind the breaks</h1><p>For the people who build the tools we use every day. While the next build runs, give yourself a moment away from the screen.</p>
    <p>With gratitude, Astra &amp; MotionPlus Physio</p>
    <Credit/>
    {evidence.map(([title,desc,name,url])=><section key={title} className="pRecord"><h2>{title}</h2><p>{desc}</p><a target="_blank" rel="noreferrer" href={url}>{name} ↗</a></section>)}
    <small>Reviewed 27 December 2026 · General wellness support. Seek professional assessment for persistent or worsening symptoms.</small>
  </>;
}
export default function Home({page='home'}){
  const {s}=useStore();
  const [session,open]=useState(null);
  const plan=personalPause(s);
  const blocked=plan.paused;
  const count=(s.pocket||[]).filter(l=>l.date===dayKey()).length;
  const latest=s.pocket?.at(-1);
  const previous=breaks.findIndex(b=>b.title===latest?.title);
  const rated=latest?.before!=null && latest?.after!=null;
  const today=page==='home';
  const guard=<Link className="pAlert" to="/checkin">{plan.flag==='emergency'?'Seek emergency medical care now.':'See a doctor before exercising.'} Review safety advice →</Link>;
  return <main className="screen pocket">
    <div className="pWrap">
      <header className="pLine pHead"><Link to="/home"><Wordmark/></Link><Finder/></header>
      {today&&<>
        <div className="pLine dateStrip"><span>{new Date().toLocaleDateString('en',{weekday:'long',day:'numeric',month:'short'})}</span><Link to="/journal">{count} {count===1?'break':'breaks'} today</Link></div>
        <h1>{s.name?'Hi, '+s.name+'.':'Time for a pause?'}</h1>
        <div className="checkPair"><Link to="/checkin"><Icon name="shield"/>Check in</Link><Link to="/track"><Icon name="track"/>Log pain</Link></div>
      </>}

      {today&&(blocked?guard:<Deck open={open}/>)}
      {session!==null&&!blocked&&<Session index={session} close={()=>open(null)}/>}
      {today&&<>
        <Row to="/library" title="Self-care library" sub="24 guides · Learn Anywhere topics and sources" icon="feed"/>
        {!blocked&&<div className="mobile-clock pocketClock"><FocusClock/></div>}
        {latest&&<section className="pRecord recent">
          <b>Last break · {latest.title}</b>
          <p>{rated?'Discomfort '+latest.before+' → '+latest.after+' / 10':new Date(latest.at).toLocaleString()}</p>
          {rated && latest.after>latest.before?<Link to="/checkin">Feeling worse? Review symptoms</Link>:<Link to="/journal">See my week</Link>}
          {!blocked&&previous>=0&&rated&&latest.after<latest.before&&latest.after<7&&<button onClick={()=>open(previous)}>Repeat break</button>}
        </section>}

        <Row to="/move" title="My break sequence" sub="Choose your breaks and their order" icon="playCircle"/>
        <Row to="/workplace" title="Check my workspace" icon="scan"/>
        <Row to="/evidence" title="For the people behind the code" sub="A note from Astra · Research and sources" icon="spark"/>
      </>}
      {['move','library','workplace'].includes(page)&&<Library group={page==='move'?'Move':page==='workplace'?'Desk':'All'} paused={blocked} open={open}/>}
      {page==='journal'&&<Journal/>}
      {page==='evidence'&&<Sources/>}
      <footer><Link to="/profile">{s.remember?'Saved in this browser':'This tab only · Change storage'}</Link><br/>MotionPlus Physio · Adult wellness support only</footer>
    </div>
    <TabBar active={page}/>
  </main>
}
