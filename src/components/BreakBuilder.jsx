import { useRef, useState } from 'react';
import { AREA_ROUTINE, MOVES, playLink, sessionSeconds } from '../data/routines.js';
import { useStore } from '../lib/store.jsx';
import { Link } from '../lib/router.jsx';
import { Icon } from './ui.jsx';

const choices = Object.entries(AREA_ROUTINE).filter(([,id])=>MOVES[id] && !MOVES[id].locked);

export default function BreakBuilder() {
  const { s, actions } = useStore();
  const dialog = useRef(null);
  const [moves, setMoves] = useState([]);
  const saved = (s.breakMix || []).filter(id=>choices.some(([,key])=>key===id));
  const toggle = id => setMoves(list=>list.includes(id) ? list.filter(key=>key!==id) : [...list,id]);
  return <section className="mix card mx mt14">
    <button className="row between" onClick={()=>{setMoves(saved);dialog.current.showModal();}}>
      <Icon name="dumbbell"/>
      <span className="grow">{saved.length?'Edit my desk break':'Build a desk break'}
        <small>{saved.length?saved.map(id=>MOVES[id].name).join(' · '):'Pick your moves and save a routine'}</small>
      </span>
      <Icon name="next"/>
    </button>
    {!!saved.length && <Link className="btn ink md block" to={playLink(saved,'My desk break')}>Play my break · {sessionSeconds(saved)}s</Link>}
    <dialog ref={dialog} className="finder composer" aria-label="Build a desk break">
      <div className="row between"><b>My desk break</b><button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></div>
      <p>Select moves in the order you want to do them.</p>
      <div className="found">
        {choices.map(([area,id])=>{
          const index=moves.indexOf(id);
          return <button key={id} aria-pressed={index>=0} onClick={()=>toggle(id)}>
            <span>{index>=0?index+1:'+'}</span>
            <strong>{area}<small>{MOVES[id].name}</small></strong>
            {MOVES[id].sec}s
          </button>;
        })}
      </div>
      <div className="row between">
        <button className="clear" onClick={()=>setMoves([])}>Clear</button>
        <button className="save" disabled={!moves.length&&!saved.length} onClick={()=>{actions.saveBreakMix(moves);dialog.current.close();}}>
          {moves.length?'Save · '+sessionSeconds(moves)+'s':saved.length?'Remove saved break':'Save'}
        </button>
      </div>
    </dialog>
  </section>;
}
