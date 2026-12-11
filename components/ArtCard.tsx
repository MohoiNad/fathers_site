import Image from 'next/image';
import Link from 'next/link';
import type { Artwork } from '../lib/artworks';
export default function ArtCard({art}:{art:Artwork}){return <article className="art-card"><Link href={'/works/'+art.slug} className="art-image"><Image src={art.images[0]} alt={'«'+art.title+'» — Андрей Маторин'} width={1200} height={900} sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"/></Link><div className="art-caption"><h3><Link href={'/works/'+art.slug}>{art.title}</Link></h3><p>{[art.year,art.size].filter(Boolean).join(' · ')}</p></div></article>}
