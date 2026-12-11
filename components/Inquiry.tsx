'use client';
import { useRef, useState } from 'react';
import { artistEmail } from '../lib/artist';
export default function Inquiry({ artwork = '', compact = false }: { artwork?: string; compact?: boolean }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    if (!navigator.onLine) { setStatus('Нет соединения. Подключитесь к интернету и попробуйте снова — запрос еще не отправлен.'); return; }
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get('_honey')) return;
    const name = String(fields.get('name') || '').trim();
    const contact = String(fields.get('contact') || '').trim();
    if (!name || !contact) { setStatus('Укажите имя и email или телефон для ответа.'); return; }
    const painting = String(fields.get('artwork') || '').trim();
    const payload: Record<string, string> = {
      name, contact, artwork: painting || 'Не выбрана', message: String(fields.get('message') || '').trim(),
      _subject: painting ? `Запрос о картине «${painting}»` : 'Сообщение с сайта Андрея Маторина',
      _url: window.location.href, _template: 'table', _honey: '',
    };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) payload.email = contact;
    sending.current = true; setBusy(true); setStatus('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${artistEmail}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || !(result.success === true || result.success === 'true')) {
        setStatus(/activat/i.test(String(result.message))
          ? 'Прием сообщений еще активируется. Пожалуйста, напишите напрямую на email, указанный рядом с формой.'
          : 'Не удалось отправить запрос. Введенный текст сохранен в форме. Попробуйте снова или напишите напрямую на email.');
        return;
      }
      setStatus('Спасибо! Ваш запрос отправлен.');
      form.reset();
    } catch { setStatus('Не удалось подтвердить отправку. Введенный текст сохранен в форме. Попробуйте позже или напишите напрямую на email.'); }
    finally { clearTimeout(timeout); sending.current = false; setBusy(false); }
  }
  return <section className={compact ? 'inquiry compact' : 'inquiry section wrap'} id="contact">
    <div className="inquiry-intro"><span className="eyebrow">Личный разговор</span><h2>{artwork ? 'Узнать стоимость' : 'Поговорим о картине'}</h2>
      <p>{artwork ? 'Стоимость и возможность приобретения можно уточнить у художника.' : 'Если какая-то работа отозвалась вам, узнайте ее стоимость и обсудите приобретение с художником.'}</p>
      <a className="contact-email" href={'mailto:' + artistEmail}>{artistEmail}</a>
    </div>
    <form onSubmit={submit} aria-busy={busy}>
      <div hidden aria-hidden="true"><label>Оставьте поле пустым<input name="_honey" tabIndex={-1} autoComplete="off"/></label></div>
      <label>Картина <span>(необязательно)</span><input name="artwork" defaultValue={artwork} maxLength={200}/></label>
      <div className="form-row"><label>Ваше имя<input name="name" required autoComplete="name" maxLength={100}/></label><label>Email или телефон<input name="contact" required maxLength={200}/></label></div>
      <label>Сообщение <span>(необязательно)</span><textarea name="message" rows={3} maxLength={2000}/></label>
      <label className="form-consent"><input type="checkbox" required name="consent"/> <span>Согласен на передачу имени, контакта и сообщения художнику через сервис FormSubmit для ответа на мой запрос.</span></label>
      <div className="form-actions"><button className="button" disabled={busy}>{busy ? 'Отправляем…' : 'Отправить запрос'}</button><span>Стоимость по запросу</span></div>
      <p role="status" className="form-status">{status}</p>
    </form>
  </section>;
}
