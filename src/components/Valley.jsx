import { useId } from 'react';

// Separate palettes keep the landscape readable in both daylight and dusk.
const palettes = [
  ['#05434b','#2b8986','#ffce84','#ffebad','#45817b','#175558','#093e44','#062b32'],
  ['#282b61','#535ca5','#ffab91','#ffdfbf','#686697','#403f78','#282e5a','#171b3b'],
  ['#57243e','#be5353','#ffc371','#fff1bf','#cd6447','#913e41','#59233d','#341d33'],
  ['#0c2752','#3779aa','#add9df','#fffcea','#688eb1','#355987','#183b65','#0b213e']
];
export default function Valley({index=0}) {
  const id=useId();
  const [top,mid,sky,sun,far,hill,pine,near]=palettes[index];
  const x=[442,424,466,430][index];
  return <svg className="valley" viewBox="0 0 600 374" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2="0" y2="1"><stop stopColor={top}/><stop offset=".34" stopColor={mid}/><stop offset=".61" stopColor={sky}/><stop offset="1" stopColor={mid}/></linearGradient>
      <linearGradient id={id+'s'}><stop stopColor={top} stopOpacity=".91"/><stop offset=".75" stopColor={top} stopOpacity="0"/></linearGradient>
      <linearGradient id={id+'w'} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={mid}/></linearGradient>
      <g id={id+'p'}><path fill="currentColor" d="M0-100l-11 35 6-3-12 26 8-4-14 28 11-4-15 20 25-4v8h4V-6l24 4-15-21 12 5-15-29 9 5-12-26 5 3Z"/></g>
    </defs>
    <rect width="600" height="374" fill={'url(#'+id+')'}/>
    {Array.from({length:32},(_,i)=><circle key={i} cx={i*91%600} cy={i*53%120} r={i%3===0?1.4:.8} fill="#fff" opacity=".64"/>)}
    <g className="orbit"><circle cx={x} cy="132" r="92" fill={sun} opacity=".09"/><circle cx={x} cy="132" r="69" fill={sun} opacity=".18"/><circle cx={x} cy="132" r="48" fill={sun}/></g>
    <path fill={sun} opacity=".52" d="M272 145q13-6 42-6 11-14 33-8 18 3 26 9l62 5Zm193-55 19-4q11-16 23-9 10-5 19 6l63 7Z"/>
    <path fill={far} d="M0 132l113 36 56-36 85 49 45-12 65 31 46-19 60-38 38 25 92-63v202H0Z"/>
    <path fill={hill} d="M0 134l84-31 193 114 102 16 113-49 37-47 71 28v123H0Z"/>
    <path fill={sky} opacity=".68" d="M529 137l-37 47 34-26 6 6 5-9 40 9Z"/>
    <path fill={pine} d="M0 165l73 3 227 76h104l196-60v108H0Z"/>
    <path fill={'url(#'+id+'w)'} d="M0 248h600v126H0Z"/>
    {Array.from({length:25},(_,i)=><rect key={i} x={x-15-i*13%53} y={250+i*4} width={12+i*17%67} height={1+i%2} rx="1" fill={sun} opacity=".6"/>)}
    <path fill={near} d="M0 215q148 13 252 52l93 8-119 9 79 18-153 18 275 54H0Zm600-2-130 34 130 10Zm0 61-94 18 41 9-173 38-105 35h331Z"/>
    {Array.from({length:50},(_,i)=>{
      const right=i>28, a=right?600-(i-28)*6:i*9;
      const scale=(.27+i*13%19/19)*(right?1-(600-a)/148:1-a/300);
      return <use key={i} href={'#'+id+'p'} color={near} transform={'translate('+a+' '+(right?218+(600-a)*.24:218+a*.19)+') scale('+scale+')'}/>;
    })}
    <rect width="600" height="248" fill={'url(#'+id+'s)'}/>
    <g transform="translate(88 218)">
      <path fill={mid} d="M0 23l29-23 27 24v25H0Z"/>
      <path fill={pine} d="M56 23h46v26H56Z"/>
      <path fill={near} d="M-8 26L28-6h43L110 26H55L28 3 0 26ZM66-12h8V5h-8Z"/>
      <path fill="#ffcd76" d="M7 29h11v11H7zm19-13h8v6h-8zm0 13h12v20H26zm39 1h11v11H65zm15 0h11v11H80Z"/>
      <path fill="none" stroke={sun} strokeWidth="4" strokeLinecap="round" opacity=".42" d="M70-19q14-5 2-11t1-13"/>
    </g>
    <g fill="none" stroke={near} strokeWidth="2.6" strokeLinecap="round"><path d="M354 88q9-2 14 5 2-10 13-12M392 68q7-1 11 4 3-7 10-8M320 104q6-1 9 3 3-6 9-6"/></g>
    <g color={near}><use href={'#'+id+'p'} transform="translate(574 342) scale(1.74)"/><use href={'#'+id+'p'} transform="translate(514 333) scale(.81)"/><use href={'#'+id+'p'} transform="translate(24 320) scale(1.3)"/></g>
  </svg>;
}
