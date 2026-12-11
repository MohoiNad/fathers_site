import { assetPath } from '../../lib/paths';
import { artistStatement, artistEmail } from '../../lib/artist';
import Image from 'next/image';
import Link from 'next/link';
export const metadata = { title: 'Об авторе и мастерская', description: 'Андрей Маторин — об абстрактной живописи, смешанной технике и творчестве как способе понять себя.' };
export default function Studio() {
  return <div className="wrap page-space">
    <div className="page-heading">
      <span className="eyebrow">Андрей Маторин</span>
      <h1>Мастерская</h1>
      <p>Место, где мысль<br/>становится живописью.</p>
      <a className="text-link small studio-about-link" href="#about">Об авторе</a>
    </div>
    <Image className="studio-cover" src={assetPath('/art/artist.webp')} alt="Андрей Маторин в мастерской" width={1800} height={1200} priority sizes="100vw"/>
    <article className="author-statement" id="about" aria-labelledby="about-title">
      <header className="author-statement-heading">
        <span className="eyebrow">От первого лица</span>
        <h2 id="about-title">Об авторе</h2>
        <p className="statement-lead">«Я пишу потому, что я есть и я здесь».</p>
      </header>
      <div className="statement-body">
        {artistStatement.map(section => <section key={section.title}>
          <h3>{section.title}</h3>
          {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>)}
        <div className="statement-signature"><span>Андрей Маторин</span><a href={'mailto:' + artistEmail}>{artistEmail}</a></div>
        <Link className="text-link small" href="/thoughts">Мысли на бумаге</Link>
      </div>
    </article>
    <div className="studio-photo-grid">
      <figure><Image src={assetPath('/art/awakening-2.webp')} alt="Пробуждение в мастерской" width={1200} height={800} sizes="(max-width: 640px) 100vw, 50vw"/><figcaption>«Пробуждение» в мастерской</figcaption></figure>
      <figure><Image src={assetPath('/art/depth-1.webp')} alt="Глубина в мастерской" width={1200} height={800} sizes="(max-width: 640px) 100vw, 50vw"/><figcaption>«Глубина» в мастерской</figcaption></figure>
    </div>
    <div className="studio-end"><h2>Продолжим разговор<br/>через картины.</h2><Link className="text-link" href="/works">Смотреть работы</Link></div>
  </div>;
}
