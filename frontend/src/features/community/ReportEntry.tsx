import Link from 'next/link';
import {Flag} from 'lucide-react';
import {getCurrentUser} from '@/features/auth/services/session.service';
import {CaseForm} from './CaseForm';
import type {CaseKind} from './constants';
export async function ReportEntry({kind,targetId,ownerId}:{kind:Exclude<CaseKind,'SUPPORT'>;targetId:string;ownerId?:string}){
 const user=await getCurrentUser();
 if(user&&user.id===ownerId)return null;
 return user?<CaseForm kind={kind} targetId={targetId}/>:<Link href="/iniciar-sesion" className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold hover:bg-accent"><Flag className="size-4"/> Iniciar sesión para reportar</Link>;
}
