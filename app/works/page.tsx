import { Suspense } from 'react';
import Catalog from '../../components/Catalog';
export const metadata={title:'Работы'};
export default function Works(){return <div className="wrap page-space"><div className="page-heading"><span className="eyebrow">Живопись</span><h1>Работы</h1><p>Две серии. Разные состояния.<br/>У каждого полотна — свой ритм.</p></div><Suspense fallback={<p>Загружаем работы…</p>}><Catalog/></Suspense><p className="catalog-note">Стоимость и возможность приобретения уточняются индивидуально.</p></div>}
