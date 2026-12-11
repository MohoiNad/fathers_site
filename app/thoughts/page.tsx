import Link from 'next/link';
import { statementExcerpts } from '../../lib/artist';
export const metadata = { title: 'Мысли', description: 'Мысли Андрея Маторина о живописи, времени, внутреннем состоянии и неповторимости каждой работы.' };
const earlierThoughts = [
  'Иногда я начинаю писать картину о спокойствии, а получается о боли.',
  'Неудачный мазок не всегда портит картину. Иногда это подсказка, как идти в работе дальше.',
  'Не все идеи должны приходить тяжело и вымученно. Бывает, что что-то легкое и простое может превратиться в творческий успех. Легкость в творчестве — это не опасный сигнал.',
  'Пустота — это часть искусства, это возможность для зрителей думать, что там и для чего.',
  'Черных полос нет, мы ходим по белому в грязной обуви самых разных оттенков.',
  'Мои картины как музыка: или мимо, или в душу.',
];
export default function Thoughts() {
  return <div className="wrap page-space">
    <div className="page-heading"><span className="eyebrow">Записи Андрея Маторина</span><h1>Мысли на бумаге</h1><p>О внутреннем состоянии, тишине<br/>и неповторимости каждого полотна.</p></div>
    <div className="thoughts-list">
      <section aria-labelledby="statement-thoughts"><h2 className="thoughts-section-title" id="statement-thoughts">О том, зачем я пишу</h2>
        {statementExcerpts.map((text, i) => <blockquote className={i === 0 || i === 3 ? 'large-thought' : ''} key={text}>{text}</blockquote>)}
        <Link className="text-link small thoughts-full-link" href="/studio#about">Полный текст об авторе</Link>
      </section>
      <section className="earlier-thoughts" aria-labelledby="earlier-thoughts"><h2 className="thoughts-section-title" id="earlier-thoughts">Еще несколько мыслей</h2>
        {earlierThoughts.map(text => <blockquote key={text}>{text}</blockquote>)}
      </section>
    </div>
    <Link className="text-link" href="/works">Вернуться к картинам</Link>
  </div>;
}
