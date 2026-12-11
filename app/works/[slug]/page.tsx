import { notFound } from 'next/navigation';
import Link from 'next/link';
import { artworks, getArtwork } from '../../../lib/artworks';
import ArtGallery from '../../../components/ArtGallery';
import ArtCard from '../../../components/ArtCard';
import Inquiry from '../../../components/Inquiry';
export const dynamicParams = false;
export function generateStaticParams(){return artworks.map(a=>({slug:a.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const a=getArtwork((await params).slug);return {title:a?.title??'Работа не найдена'}}
export default async function Work({params}:{params:Promise<{slug:string}>}){const art=getArtwork((await params).slug);if(!art)notFound();const related=artworks.filter(a=>a.series===art.series&&a.slug!==art.slug).slice(0,3);return <div className="wrap page-space"><Link className="text-link small back-link" href="/works">Все работы</Link><div className="work-layout"><ArtGallery images={art.images} title={art.title}/><div className="work-info"><Link className="eyebrow" href={'/works?series='+(art.series==='Цветы'?'flowers':'energy')}>Серия «{art.series}»</Link><h1>{art.title}</h1><dl>{art.year&&<><dt>Год</dt><dd>{art.year}</dd></>}{art.size&&<><dt>Размер</dt><dd>{art.size}</dd></>}{art.medium&&<><dt>Материалы</dt><dd>{art.medium}</dd></>}</dl><div className="purchase"><p>Стоимость по запросу</p><a className="button" href="#contact">Узнать стоимость</a><p className="secondary">Возможность приобретения уточняется у художника.</p></div></div></div><Inquiry artwork={art.title} compact/><section className="section"><div className="section-heading"><h2>В той же серии</h2></div><div className="art-grid">{related.map(a=><ArtCard art={a} key={a.slug}/>)}</div></section></div>}
