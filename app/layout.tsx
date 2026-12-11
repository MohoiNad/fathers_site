import type { Metadata } from 'next';
import { Header, Footer } from '../components/Shell';
import Pwa from '../components/Pwa';
import { assetPath } from '../lib/paths';
import './globals.css';
export const metadata: Metadata = { title: {default:'Андрей Маторин — живопись',template:'%s — Андрей Маторин'},description:'Живопись как способ услышать себя. Работы, мысли и мастерская художника Андрея Маторина.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {return <html lang="ru"><head><link rel="stylesheet" href={assetPath('/fonts/fonts.css')}/><link rel="manifest" href={assetPath('/manifest.webmanifest')}/><meta name="theme-color" content="#fafaf9"/><link rel="icon" href={assetPath('/icons/icon-192.png')}/><link rel="apple-touch-icon" href={assetPath('/icons/apple-touch-icon.png')}/><meta name="apple-mobile-web-app-capable" content="yes"/><meta name="apple-mobile-web-app-title" content="Маторин"/></head><body><a className="skip" href="#main">Перейти к содержанию</a><Header/><main id="main">{children}</main><Footer/><Pwa/></body></html>}
