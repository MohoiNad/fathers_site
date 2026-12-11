import Link from 'next/link';
export default function NotFound(){return <div className="wrap page-space"><div className="page-heading"><span className="eyebrow">Страница не найдена</span><h1>Здесь пока пусто.</h1><p>Возможно, работа находится в другом разделе.</p><Link href="/works" className="text-link">Посмотреть картины</Link></div></div>}
