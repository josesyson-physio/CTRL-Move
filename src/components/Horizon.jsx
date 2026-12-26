// A desk break at sunrise. Instance-specific IDs allow two views on one page.
import { useId } from 'react';

export default function Horizon() {
  const id = useId();
  return <svg className="horizon" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 400" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#80d6cf"/><stop offset=".64" stopColor="#fff1bf"/><stop offset="1" stopColor="#ffad70"/>
      </linearGradient>
      <g id={id+'tree'} fill="currentColor">
        <path d="M0 0l-10 34 5-3-12 26 8-4-15 28 21-6v16h6V75l21 6L9 53l8 4L5 31l5 3Z"/>
      </g>
    </defs>
    <path fill={'url(#'+id+')'} d="M0 0h600v400H0z"/>
    <circle cx="399" cy="159" r="121" fill="#fff6cf" opacity=".25"/>
    <circle cx="399" cy="159" r="91" fill="#fff9d9"/>
    <g fill="#fffbea" opacity=".78">
      <path d="M-20 110q20-12 58-12 28-49 72-5 32-7 51 10l59 7ZM438 138q15-9 39-8 28-42 61-9 51-13 87 17Z"/>
    </g>
    <path fill="#e9af82" d="M0 236l88-69 47 14 67-42 112 81 58-14 90-49 41 17 97-69v295H0Z"/>
    <path fill="#86ae9d" d="M0 144l54 21 91 52 86-20 124 56 111-32 75-41 59-17v237H0Z"/>
    <path fill="#408e84" d="M0 190q57 6 121 53t215 44q125-14 264-86v199H0Z"/>
    <path fill="#156566" d="M0 240q122 39 260 83 155-17 340-70v147H0Z"/>
    {Array.from({length:44},(_,i)=>{
      const scale = .26+(i*17%11)/15;
      return <use key={i} href={'#'+id+'tree'} color="#156566" transform={'translate('+i*14+' '+(337-Math.abs(i-21)*3.5-74*scale)+') scale('+scale+')'}/>;
    })}
    <g stroke="#163838" strokeWidth="3" strokeLinecap="round" fill="none">
      <path d="M110 61q12-3 18 7 4-12 16-13M170 85q9-1 14 6 4-8 12-9M454 65q8-1 13 4 4-8 11-9"/>
    </g>
    <g className="reach">
      <path fill="none" stroke="#ac5236" strokeWidth="23" strokeLinecap="round" d="M253 238L190 135 278 50M337 229L360 120 295 50"/>
      <path fill="none" stroke="#ec8960" strokeWidth="19" strokeLinecap="round" d="M249 238L187 135 278 50M334 229L357 120 294 50"/>
      <path fill="#f2986a" d="M263 54q10-24 24-25l30 2q6 7-6 9l-12 1 10 12-12 11-13-9-10 9Z"/>
      <path fill="#112a34" d="M264 161c-17-20-7-49 18-52 34-4 46 26 36 50l-10 30h-34Z"/>
      <circle cx="271" cy="116" r="17" fill="#112a34"/>
      <path fill="#bc5738" d="M275 161l32-1 5 38-43 1Z"/>
      <path fill="#ff713e" d="M263 185l-39-62-46 33 54 94 3 98h133l-19-110 40-107-51-16-25 70q-25 14-50 0Z"/>
      <path fill="#c73c22" d="M235 348l-3-98-21-38 59 63-27-16 14 89Zm114-110 22-61-36 65 9 56-41-27 49 77h16Z"/>
      <path fill="none" stroke="#922e20" strokeWidth="3" d="M264 185q24 20 49 0M189 164l39-29M336 124l49 16"/>
    </g>
    <path fill="#102e35" d="M220 400l-14-106q-2-22 23-22h133q24 0 20 23l-12 105Z"/>
    <path fill="#284950" d="M228 400l-13-102q-2-17 17-17h127q17 0 14 17l-11 102Z"/>
    <path fill="#ffbd7d" d="M0 363h600v37H0z"/>
    <path fill="#112a34" d="M0 377h600v23H0zM416 358l21-90q1-7 9-7h117q9 0 6 10l-20 92H387q-9 0-11-7Z"/>
    <circle cx="496" cy="313" r="9" fill="#86dcd0"/>
    <g fill="#102e35">
      <path d="M71 316Q-12 304 8 223q61 27 63 93M73 320q-23-71 23-129 41 78-23 129M77 320q15-53 76-55-1 48-76 55"/>
      <path fill="#ffd070" d="M41 313h72l-10 50H52Z"/>
      <path fill="#eff9ee" d="M136 321h46v42h-46Z"/>
      <circle cx="184" cy="341" r="12" stroke="#eff9ee" strokeWidth="6" fill="none"/>
    </g>
  </svg>;
}
