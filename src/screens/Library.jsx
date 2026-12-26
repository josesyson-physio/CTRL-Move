import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { buildPlan, deskScore } from '../lib/plan.js';
import { BREAKS, breakById, breakLength } from '../data/breaks.js';
import { DESK_GUIDES, GROUPS, GROUP_TABS, GUIDES, REFS } from '../data/library.js';
import { Icon, TabBar, Wordmark } from '../components/ui.jsx';
import { BreakSession } from '../components/Breaks.jsx';
import GuideSources from '../components/GuideSources.jsx';
import ToolFinder from '../components/ToolFinder.jsx';

const TITLES = { Desk: 'Desk guides', Move: 'Build my breaks' };
const LEADS = {
  Desk: 'Make one change at a time. Tick each part you have checked.',
  Move: 'Choose your own sequence. Open a guide to add its break to your list.',
  All: 'For adults at a desk. Everyday movement, work habits and when to get help.',
};

export default function Library({ group = 'All' }) {
  const { s, actions } = useStore();
  const [tab, setTab] = useState(GROUP_TABS.includes(group) ? group : 'All');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const [brk, setBrk] = useState(null);
  const paused = buildPlan(s).paused;
  const saved = s.settings.savedGuides || [];
  const checked = s.settings.deskChecks || [];
  const mine = (s.settings.myBreaks || []).filter((id) => breakById(id));
  const toggle = (key, list, id) => actions.setSetting(key, list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const still = s.settings.still || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const shown = GUIDES.filter((x) => (tab === 'All' || tab === x.group || (tab === 'Saved' && saved.includes(x.id)))
    && words.every((w) => [x.title, x.topic, x.why, ...x.steps, ...x.refs.map((r) => (REFS[r] ? REFS[r][0] : ''))].join(' ').toLowerCase().includes(w)));
  const desk = s.desk ? deskScore(s.desk.answers) : null;

  function openGuide(id) {
    setOpenId(id === openId ? null : id);
    if (id !== openId) requestAnimationFrame(() => { const el = document.getElementById('guide-' + id); if (el) el.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' }); });
  }

  return (
    <main className="screen pocket">
      <div className="pWrap learn">
        <header className="pLine pHead"><Link to="/home"><Wordmark /></Link><ToolFinder /></header>
        <h1>{TITLES[group] || 'Self-care library'}</h1>
        <p>{LEADS[group] || LEADS.All}</p>
        {paused && <Link className="pAlert" to="/checkin">Movement is paused. Review your safety answers.</Link>}

        <label className="guideSearch">
          <Icon name="search" />
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setOpenId(null); }} aria-label="Search guides" placeholder="Try wrist, walking or neck" />
        </label>
        <div className="gTabs">
          {GROUP_TABS.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setOpenId(null); setQ(''); }}>{t}{t === 'Saved' ? ` ${saved.length}` : ''}</button>
          ))}
        </div>

        {tab === 'Desk' && (
          <section className="gStatus">
            <b>Workspace checklist · {checked.filter((id) => DESK_GUIDES.some((x) => x.id === id)).length} of {DESK_GUIDES.length}</b>
            <progress max={DESK_GUIDES.length} value={checked.filter((id) => DESK_GUIDES.some((x) => x.id === id)).length} />
            <small>Tracks the parts you have reviewed. For a scored check of your setup, run the Desk Audit.</small>
            <Link to="/desk" className="btn lime md block" style={{ marginTop: 12 }}>{desk != null ? `Desk Audit · ${desk}% · redo` : 'Run the 3-minute Desk Audit'}</Link>
          </section>
        )}

        {tab === 'Move' && mine.length > 0 && (
          <section className="gStatus">
            <b>My sequence</b>
            {mine.map((id, i) => {
              const b = breakById(id);
              return (
                <div className="gPick" key={id}>
                  <button disabled={paused} onClick={() => setBrk(id)}>{i + 1}. {b.title} · {breakLength(b.seconds)}</button>
                  <button aria-label={`Remove ${b.title}`} onClick={() => toggle('myBreaks', mine, id)}>×</button>
                </div>
              );
            })}
            <small>Start each break when you are ready. Stop at any time.</small>
          </section>
        )}

        <div className="gCount" role="status">{shown.length} {shown.length === 1 ? 'guide' : 'guides'} · {tab}</div>
        {!shown.length && <button className="pQuiet" onClick={() => { setTab('All'); setQ(''); }}>Show all guides</button>}

        {shown.map((x) => {
          const open = openId === x.id;
          const isSaved = saved.includes(x.id);
          const b = x.brk ? breakById(x.brk) : null;
          return (
            <article className={'guide' + (open ? ' reading' : '')} id={'guide-' + x.id} key={x.id}>
              <button className="gTitle" aria-expanded={open} onClick={() => openGuide(x.id)}>
                <span className={'gIcon tone' + GROUP_TABS.indexOf(x.group)}><Icon name={GROUPS[x.group]} /></span>
                <span>
                  {x.title}
                  <small>{x.group}{b ? ` · ${breakLength(b.seconds)}` : ''}{isSaved ? ' · Saved' : ''}{checked.includes(x.id) ? ' · Checked' : ''}</small>
                </span>
                <Icon name="next" size={18} />
              </button>
              {open && (
                <div className="gBody">
                  <p>{x.why}</p>
                  {x.group === 'Get help' && <div className="pAlert">{x.limit}</div>}
                  {!paused || !b
                    ? <ol>{x.steps.map((st) => <li key={st}>{st}</li>)}</ol>
                    : <Link to="/checkin">Review warning signs before moving.</Link>}
                  {x.group !== 'Get help' && <div className="pNote">{x.limit}</div>}
                  {x.group === 'Desk' && (
                    <button className="pPrimary" aria-pressed={checked.includes(x.id)} onClick={() => toggle('deskChecks', checked, x.id)}>{checked.includes(x.id) ? 'Checked · Undo' : 'Mark as checked'}</button>
                  )}
                  {b && !paused && (
                    <>
                      <button className="pPrimary" onClick={() => setBrk(b.id)}>Try this break · {breakLength(b.seconds)}</button>
                      <button className="pQuiet" aria-pressed={mine.includes(b.id)} onClick={() => toggle('myBreaks', mine, b.id)}>{mine.includes(b.id) ? 'Remove from my sequence' : 'Add to my sequence'}</button>
                    </>
                  )}
                  <button className="pQuiet" aria-pressed={isSaved} onClick={() => toggle('savedGuides', saved, x.id)}>{isSaved ? 'Remove bookmark' : 'Save guide'}</button>
                  <GuideSources guide={x} />
                  <button className="pQuiet" onClick={() => { setOpenId(null); const el = document.getElementById('guide-' + x.id); if (el) el.querySelector('button').focus(); }}>Close guide</button>
                </div>
              )}
            </article>
          );
        })}

        {tab === 'Move' && (
          <p className="gCount">{BREAKS.length} guided breaks · each one counts towards your Move Plan</p>
        )}
        <Link className="pQuiet" to="/science">Sources, credits and limits</Link>
        <footer>MotionPlus Physio · General wellness guidance. It does not diagnose.</footer>
      </div>
      {brk && <BreakSession breakId={brk} onClose={() => setBrk(null)} />}
      <TabBar active={group === 'Move' ? 'track' : 'feed'} />
    </main>
  );
}
