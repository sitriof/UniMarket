'use client';
import { useState } from 'react';
import Image from 'next/image';
import { FileText, GraduationCap, Package } from 'lucide-react';

export function PurchaseImage({ imageId, type, title, large = false }: { imageId?: string | null; type: 'PHYSICAL' | 'DIGITAL' | 'TUTORING'; title: string; large?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  const Icon = type === 'TUTORING' ? GraduationCap : type === 'DIGITAL' ? FileText : Package;
  return <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-accent ${large ? 'size-20 sm:size-24' : 'size-14 sm:size-16'}`}>
    {imageId && failed !== imageId ? <Image src={`/api/v1/images/${imageId}`} alt={title} fill unoptimized sizes={large ? '96px' : '64px'} className="object-contain bg-white p-1" onError={() => setFailed(imageId)}/> : <Icon aria-hidden="true" className="size-7 text-secondary" strokeWidth={1.6}/>}
  </div>;
}
