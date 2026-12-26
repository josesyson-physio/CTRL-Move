import {createContext,useContext,useEffect,useMemo,useState,useCallback} from 'react';
import {dayKey} from './score.js';

const KEY='ctrlmove.personal.v1';
const empty=()=>({
  name:'',remember:false,settings:{voice:true,haptics:true},activeDays:{},
  sit:{start:null,goal:45,notified:false},pocket:[],painLogs:[],checkins:[],redFlags:null,discomfortPause:false
});
function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||'null');
    return saved?{...empty(),...saved}:empty();
  }catch{return empty()}
}
const Context=createContext(null);
export const useStore=()=>useContext(Context);
export function StoreProvider({children}){
  const [s,set]=useState(load);
  const [toasts,announce]=useState([]);
  const [error,warn]=useState(false);
  useEffect(()=>{
    try{
      const data=JSON.stringify(s);
      if(s.remember){
        localStorage.setItem(KEY,data);
        sessionStorage.removeItem(KEY);
      }else{
        sessionStorage.setItem(KEY,data);
      }
      warn(false);
    }catch{warn(true)}
  },[s]);
  useEffect(()=>{
    function sync(e){
      if(e.key===KEY&&s.remember)set(e.newValue?load():empty());
    }
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[s.remember]);
  const toast=useCallback(text=>{
    const id=Date.now();
    announce([{id,text}]);
    setTimeout(()=>announce(items=>items.filter(t=>t.id!==id)),3000);
  },[]);
  const actions=useMemo(()=>{
    const change=fn=>set(prev=>({...prev,...fn(prev)}));
    const timer=fn=>change(p=>({sit:{...p.sit,...fn(p.sit)}}));
    const mark=p=>({...p.activeDays,[dayKey()]:true});
    function remove(){
      try{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY);return true}
      catch{warn(true);return false}
    }
    return {
      setName:name=>change(()=>({name})),
      remember:remember=>{if(remember||remove())change(()=>({remember}))},
      resetAll:()=>{if(remove())set(empty())},
      exportData:()=>JSON.stringify(s,null,2),
      setSetting:(k,v)=>change(p=>({settings:{...p.settings,[k]:v}})),
      startSit:()=>timer(()=>({start:Date.now(),notified:false})),
      stopSit:()=>timer(()=>({start:null,notified:false})),
      setSitGoal:goal=>timer(t=>t.start?{}:{goal}),
      snooze:()=>timer(t=>({start:Date.now()-(t.goal-5)*60000,notified:false})),
      markSitNotified:()=>timer(()=>({notified:true})),
      logPocket:entry=>change(p=>({pocket:[...p.pocket,entry].slice(-365),activeDays:mark(p),
        sit:{...p.sit,start:p.sit.start?entry.at:null,notified:false}})),
      ratePocket:(at,after)=>change(p=>({pocket:p.pocket.map(l=>l.at===at?{...l,after}:l),
        discomfortPause:p.discomfortPause||after>=7||p.pocket.some(l=>l.at===at&&l.before!=null&&after>l.before)})),
      pause:()=>change(()=>({discomfortPause:true})),
      logPain:({zones,pain,comfort})=>change(p=>({activeDays:mark(p),discomfortPause:p.discomfortPause||pain>=7,
        painLogs:[...p.painLogs,{at:Date.now(),date:dayKey(),zones:zones.map(z=>z.label),pain,comfort}].slice(-365)})),
      saveRedFlags:answers=>change(()=>({redFlags:{at:Date.now(),answers},discomfortPause:false})),
      saveCheckin:rec=>change(p=>({activeDays:mark(p),checkins:[...p.checkins,{...rec,at:Date.now(),date:dayKey()}].slice(-365)}))
    }
  },[s]);
  return <Context.Provider value={{s,actions,toast,toasts}}>
    {error&&<div role="alert" className="pAlert">Storage unavailable. The browser could not confirm that changes were saved or deleted.</div>}
    {children}
  </Context.Provider>
}
export function useTicker(on){
  const [,tick]=useState(0);
  useEffect(()=>{if(!on)return;const id=setInterval(()=>tick(n=>n+1),1000);return ()=>clearInterval(id)},[on]);
}
