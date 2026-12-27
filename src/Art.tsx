import {ListFilter,Database,Tags,ChartLine,Split,Group,ShieldCheck,BrainCircuit,Layers,ChartColumn,SlidersHorizontal,Grid3X3,ScanLine,Blend,Scissors,WholeWord,MapPin,Smile,Brush,Image,CopyCheck,Braces,ClipboardCheck,Map,Focus,Notebook,Orbit,Wrench,FileStack,Search,Library,ChartBar,Workflow,Settings,Repeat2,Save,UserCheck,GraduationCap,Leaf,Factory,Truck,PenLine,ScanEye,FileSearch,MonitorPlay,ListChecks,Mic} from 'lucide-react'
export function Art({id}:{id:number}){
const Icon=[PenLine,ScanEye,FileSearch,MonitorPlay,ListChecks,Mic,ListFilter,Database,Tags,ChartLine,Split,Group,ShieldCheck,BrainCircuit,Layers,ChartColumn,SlidersHorizontal,Grid3X3,ScanLine,Blend,Scissors,WholeWord,MapPin,Smile,Brush,Image,CopyCheck,Braces,ClipboardCheck,Map,Focus,Notebook,Orbit,Wrench,FileStack,Search,Library,ChartBar,Workflow,Settings,Repeat2,Save,UserCheck,GraduationCap,Leaf,Factory,Truck][id-3]
return <svg viewBox="0 0 340 165" className="art" fill="none" stroke="#272047" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
<ellipse cx="170" cy="141" rx="79" ry="7" fill="#38276b" opacity=".11" stroke="none"/>
<path d="M75 36q2 13 13 14-11 2-13 14-2-12-13-14 11-1 13-14ZM252 98q1 9 10 10-9 1-10 11-2-10-10-11 8-1 10-10Z" fill="#ffcf4c" strokeWidth="2.4"/>
<path d="M83 115l9-5m-4 17 10-4m138-91 6-10m4 17 11-5" strokeWidth="3"/>
{id===0?<g transform="rotate(-9 170 80)">
<path d="M128 39v-9m21 8V25m21 13V25m21 13V25m21 14v-9M128 122v12m21-11v14m21-14v14m21-14v14m21-15v12M116 50h-12m12 20h-15m15 20h-15m15 20h-12m120-60h12m-12 20h15m-15 20h15m-15 20h12" strokeWidth="6"/>
<rect x="115" y="36" width="110" height="92" rx="17" fill="#714fe2"/><rect x="115" y="30" width="110" height="91" rx="17" fill="#aa91ff"/><rect x="128" y="43" width="84" height="65" rx="11" fill="#fff"/>
<path d="M143 90l13-30 13 30m-21-10h16m18-20h13m-6 0v30m-7 0h13" strokeWidth="6"/></g>
:id===1?<g>{[42,82,122].map(y=><path key={y} d={'M109 '+y+'L170 26 230 53 170 82 109 '+y+' 170 137 230 111 170 26M170 82L230 111M170 137L230 53'} strokeWidth="2.6"/>)}{[[109,42],[109,82],[109,122],[170,26],[170,82],[170,137],[230,53],[230,111]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===4?17:12} fill={['white','#52cfb0','#ffe083'][i%3]}/>)}</g>
:id===2?<g><path d="M112 29h79q17 0 17 17v36q0 15-17 15h-53l-26 18V97q-17 0-17-17V46q0-17 17-17" fill="#ffb846"/><path d="M117 53h65m-65 19h28"/><path d="M168 64h64q16 0 16 16v31q0 16-16 16v15l-21-15h-43q-16 0-16-16V80q0-16 16-16" fill="white"/>{[180,200,220].map(x=><circle key={x} cx={x} cy="96" r="4" fill="#30294c"/>)}</g>
:<g transform="rotate(-7 170 80)"><rect x="119" y="34" width="110" height="104" rx="24" fill="#9282eb"/><rect x="112" y="26" width="110" height="104" rx="24" fill="white"/><g transform="translate(133 45) scale(3.45)"><Icon strokeWidth={1.6}/></g></g>}
</svg>}
