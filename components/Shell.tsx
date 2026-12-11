'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
const links = [['/works','Работы'],['/thoughts','Мысли'],['/studio','Мастерская'],['/#contact','Контакт']];
export function Header(){ const path=usePathname();const [open,setOpen]=useState(false);return <header className="header wrap"><Link href="/" className="wordmark" onClick={()=>setOpen(false)}>Андрей Маторин</Link><button className="menu-toggle" aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)}>{open?'Закрыть':'Меню'}</button><nav id="navigation" className={open?'nav open':'nav'} aria-label="Основная навигация">{links.map(([href,label])=><Link aria-current={path===href?'page':undefined} href={href} key={href} onClick={()=>setOpen(false)}>{label}</Link>)}</nav></header>}
export function Footer(){return <footer className="footer wrap"><Link href="/" className="wordmark">Андрей Маторин</Link><p>Живопись. Мысли. Присутствие.</p><nav aria-label="Навигация в подвале">{links.map(([href,label])=><Link href={href} key={href}>{label}</Link>)}</nav></footer>}
