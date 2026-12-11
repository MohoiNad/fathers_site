'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { artworks } from '../lib/artworks';
import ArtCard from './ArtCard';
export default function Catalog(){const params=useSearchParams();const initial=params.get('series');const [series,setSeries]=useState(initial==='energy'?'Энергия':initial==='flowers'?'Цветы':'Все работы');const list=artworks.filter(a=>series==='Все работы'||a.series===series);return <><div className="catalog-toolbar"><div className="filters" aria-label="Выбрать серию">{['Все работы','Энергия','Цветы'].map(s=><button key={s} onClick={()=>{setSeries(s);const u=new URL(window.location.href);if(s==='Все работы')u.searchParams.delete('series');else u.searchParams.set('series',s==='Энергия'?'energy':'flowers');window.history.replaceState(null,'',u)}} aria-pressed={series===s}>{s}</button>)}</div><span>{list.length} {list.length===1?'работа':list.length>=2&&list.length<=4?'работы':'работ'}</span></div><div className="art-grid catalog-grid">{list.map(a=><ArtCard key={a.slug} art={a}/>)}</div></>}
