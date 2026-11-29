'use client';
import {useId, useRef, useState, type ReactNode, type KeyboardEvent} from 'react';
import {Package, GraduationCap, MessageSquare} from 'lucide-react';
const tabs = [{label:'Productos',icon:Package},{label:'Tutorías',icon:GraduationCap},{label:'Opiniones',icon:MessageSquare}];
export function ProfileTabs({products,tutoring,reviews,counts}:{products:ReactNode;tutoring:ReactNode;reviews:ReactNode;counts:[number,number,number]}) {
  const [active,setActive]=useState(0);const base=useId();const refs=useRef<(HTMLButtonElement|null)[]>([]);
  const content=[products,tutoring,reviews];
  function key(e:KeyboardEvent<HTMLButtonElement>,index:number){
    const next=e.key==='ArrowRight'?(index+1)%3:e.key==='ArrowLeft'?(index+2)%3:e.key==='Home'?0:e.key==='End'?2:null;
    if(next!==null){e.preventDefault();setActive(next);refs.current[next]?.focus();}
  }
  return <div className="space-y-6"><div role="tablist" aria-label="Actividad del perfil" className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-surface p-1.5 shadow-sm sm:gap-2 sm:p-2">
    {tabs.map(({label,icon:Icon},i)=><button key={label} type="button" role="tab" id={`${base}-tab-${i}`} aria-controls={`${base}-panel-${i}`} aria-selected={active===i} tabIndex={active===i?0:-1} ref={el=>{refs.current[i]=el;}} onKeyDown={e=>key(e,i)} onClick={()=>setActive(i)} className={`flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-hover sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${active===i?'bg-primary text-primary-foreground shadow-sm':'text-muted hover:bg-background hover:text-foreground'}`}><Icon className="size-5" aria-hidden="true"/><span>{label}</span><span className={`rounded-full px-2 py-0.5 text-xs ${active===i?'bg-black/10':'bg-background text-foreground'}`}>{counts[i]}</span></button>)}
    </div>{content.map((panel,i)=><div key={i} role="tabpanel" id={`${base}-panel-${i}`} aria-labelledby={`${base}-tab-${i}`} hidden={active!==i} tabIndex={0} className="focus-visible:outline-2 focus-visible:outline-primary-hover">{panel}</div>)}</div>;
}
