import {useState} from 'react';
import {guides,papers} from '../data/guides.js';
import {topicIndex,revision} from '../data/topicIndex.js';
import {breaks,lengthLabel} from '../lib/pocket.js';
import {Link} from '../lib/router.jsx';
import {useStore} from '../lib/personal.jsx';
import {Icon} from '../components/ui.jsx';

const base='https://github.com/josesyson-physio/learn-anywhere/blob/'+revision+'/';
const icons={'Move':'playCircle','Desk':'scan','Understand':'feed','Get help':'shield'};
const groups=['All',...Object.keys(icons),'Saved'];
function External({url,children}){
  return <a href={url} rel="noopener noreferrer" referrerPolicy="no-referrer" target="_blank">{children}<span aria-hidden="true"> →</span></a>
}

export function References({item}){
  const [file,line]=topicIndex[item.topic];
  return <section className="citations">
    <h2>Sources for this guide</h2>
    {item.refs.map(k=><External key={k} url={papers[k][1]}>{papers[k][0]}</External>)}
    <details><summary>Related Learn Anywhere topic</summary>
      <p>Student material for background study. Use the public guidance above for personal actions.</p>
      <External url={base+'library/'+file+'.js#L'+line}>{item.topic}</External>
      <small>Learn Anywhere contributors · {revision.slice(0,8)}</small>
    </details>
  </section>
}

export function Credit(){
  return <section className="pRecord citations">
    <h2>How this library was built</h2>
    <p>We used topic identifiers and bibliography leads from Learn Anywhere contributors. We wrote the guides independently using the linked public sources. The research references describe their own populations and methods. Timers are optional examples.</p>
    <p>Learn Anywhere lessons and quizzes are licensed under CC BY-NC-SA 4.0 and are not bundled here. Its software has a separate MIT licence. No endorsement is implied.</p>
    <External url={base+'README.md'}>Learn Anywhere · source revision</External>
    <External url={base+'CONTENT-LICENSE.md'}>Educational content terms</External>
    <External url="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</External>
    <p>Source links open external websites. The app does not add journal entries or personal details to these links.</p>
    <details><summary>Check-in and safety references</summary>
      <p>The check-in uses adapted symptom questions and general warning signs. This version has not been validated as a test. The 7 out of 10 pause is a design precaution, not a clinical threshold.</p>
      <External url="https://pubmed.ncbi.nlm.nih.gov/15676628/">Kuorinka et al. · Nordic questionnaires (1987)</External>
      <External url="https://pubmed.ncbi.nlm.nih.gov/32438853/">Finucane et al. · Spinal warning signs (2020)</External>
      <External url="https://pubmed.ncbi.nlm.nih.gov/36099171/">Rushton et al. · Cervical framework (2023)</External>
      <External url="https://112.gov.in/">Emergency Response Support System · India</External>
    </details>
    <details><summary>All guide references ({Object.keys(papers).length})</summary>
      {Object.values(papers).map(([name,url])=><External key={url} url={url}>{name}</External>)}
    </details>
    <small>Sources checked 27 December 2026 · No independent clinical sign-off.</small>
  </section>
}
export function Library({group='All',paused,open}){
  const {s,actions}=useStore();
  const [category,choose]=useState(group);
  const [text,search]=useState('');
  const [reading,read]=useState(null);
  const saved=s.settings.savedGuides||[];
  const checked=s.settings.deskChecks||[];
  const routine=s.settings.myBreaks||[];
  const flip=(key,list,id)=>actions.setSetting(key,list.includes(id)?list.filter(k=>k!==id):[...list,id]);
  const rows=guides.filter(g=>(category==='All'||category===g.group||(category==='Saved'&&saved.includes(g.id)))&&
    text.toLowerCase().trim().split(/\s+/).every(word=>[g.title,g.topic,g.why,...g.steps,...g.refs.map(k=>papers[k][0])].join(' ').toLowerCase().includes(word)));
  function toggle(id){
    read(id===reading?null:id);
    if(id!==reading)requestAnimationFrame(()=>document.getElementById('guide-'+id)?.scrollIntoView({block:'start',behavior:s.settings.still||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  }
  return <div className="learn">
    <h1>{group==='Desk'?'Desk check':group==='Move'?'Build my breaks':'Self-care library'}</h1>
    <p>{group==='Desk'?'Make one change at a time. Tick each part you have checked.':group==='Move'?'Choose your own sequence. Open a guide to add it to your list.':'For adults at a desk. Explore everyday movement, work habits and when to get help.'}</p>
    {paused&&<Link className="pAlert" to="/checkin">Movement is paused. Review your safety answers.</Link>}
    <label className="guideSearch"><Icon name="search"/><input type="search" value={text} onChange={e=>{search(e.target.value);read(null)}} aria-label="Search guides" placeholder="Try wrist, walking or neck"/></label>
    <div className="gTabs">{groups.map(g=><button key={g} aria-pressed={category===g} onClick={()=>{choose(g);read(null);search('')}}>{g}{g==='Saved'?' '+saved.length:''}</button>)}</div>
    {category==='Desk'&&<section className="gStatus"><b>Workspace checklist · {checked.length} of 8</b><progress max="8" value={checked.length}/><small>Tracks items reviewed, without assigning a health score.</small></section>}
    {category==='Move'&&routine.length>0&&<section className="gStatus"><b>My sequence</b>
      {routine.map((n,i)=><div className="gPick" key={n}>
        <button disabled={paused} onClick={()=>open(n)}>{i+1}. {breaks[n].title} · {lengthLabel(breaks[n].seconds)}</button>
        <button aria-label={'Remove '+breaks[n].title} onClick={()=>flip('myBreaks',routine,n)}>×</button>
      </div>)}
      <small>Start each break when ready. Stop at any time.</small>
    </section>}
    <div className="gCount" role="status">{rows.length} {rows.length===1?'guide':'guides'} · {category}</div>
    {!rows.length&&<button className="pQuiet" onClick={()=>{choose('All');search('')}}>Show all guides</button>}
    {rows.map(item=>{
      const on=reading===item.id, fav=saved.includes(item.id),n=item.session;
      return <article className={'guide '+(on?'reading':'')} key={item.id} id={'guide-'+item.id}>
        <button className="gTitle" aria-expanded={on} onClick={()=>toggle(item.id)}>
          <span className={'gIcon tone'+groups.indexOf(item.group)}><Icon name={icons[item.group]}/></span>
          <span>{item.title}<small>{item.group}{n!=null?' · '+lengthLabel(breaks[n].seconds):''}{fav?' · Saved':''}{checked.includes(item.id)?' · Checked':''}</small></span>
          <Icon name="next" size={18}/>
        </button>
        {on&&<div className="gBody">
          <p>{item.why}</p>
          {item.group==='Get help'&&<div className="pAlert">{item.limit}</div>}
          {!paused||n==null?<ol>{item.steps.map(l=><li key={l}>{l}</li>)}</ol>:<Link to="/checkin">Review warning signs before moving.</Link>}
          {item.group!=='Get help'&&<div className="pNote">{item.limit}</div>}
          {item.group==='Desk'&&<button className="pPrimary" aria-pressed={checked.includes(item.id)} onClick={()=>flip('deskChecks',checked,item.id)}>{checked.includes(item.id)?'Checked · Undo':'Mark as checked'}</button>}
          {n!=null&&!paused&&<>
            <button className="pPrimary" onClick={()=>open(n)}>Try this break · {lengthLabel(breaks[n].seconds)}</button>
            <button className="pQuiet" aria-pressed={routine.includes(n)} onClick={()=>flip('myBreaks',routine,n)}>{routine.includes(n)?'Remove from my sequence':'Add to my sequence'}</button>
          </>}
          <button className="pQuiet" aria-pressed={fav} onClick={()=>flip('savedGuides',saved,item.id)}>{fav?'Remove bookmark':'Save guide'}</button>
          <References item={item}/>
          <button className="pQuiet" onClick={()=>{read(null);document.getElementById('guide-'+item.id).querySelector('button').focus()}}>Close guide</button>
        </div>}
      </article>
    })}
    <Link className="pQuiet" to="/evidence">Sources, credits and limits</Link>
  </div>
}
