import { useState, type FormEvent } from 'react'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { CONTACT_EMAIL, FORM_ENDPOINT, PRAYER_LINE_EMAIL, PRAYER_LINE_PHONE } from '../data'

type SendState = 'idle' | 'sending' | 'sent' | 'error'

const REASONS = ['General enquiry', 'Invitation to host SOTM in your location', 'Prayer request', 'Partnership', 'Testimony']

export default function Contact() {
  const [state, setState] = useState<SendState>('idle')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!FORM_ENDPOINT) return
    const form = e.currentTarget
    setState('sending')
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      })
      if (!res.ok) throw new Error(`Form endpoint responded ${res.status}`)
      form.reset()
      setState('sent')
    } catch {
      setState('error')
    }
  }

  const mailto = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
  const inputClass = 'mt-2 w-full border-0 border-b-2 border-ink bg-transparent py-3 text-lg'

  return (
    <>
      <Seo
        title="Contact"
        description="Reach Segun Obadje Teaching Ministries: invitations, prayer requests, partnership and general enquiries."
      />

      <Stage
        title="Contact"
        tone="steel"
        cutout={{ name: 'standing-navy', alt: 'Apostle Segun Obadje', at: '68%' }}
        lede="For invitations, prayer requests, partnership and testimonies."
      >
        <a href={`mailto:${CONTACT_EMAIL}`} className="btn-ink">
          {CONTACT_EMAIL}
        </a>
      </Stage>

      <section className="bg-white py-20 lg:py-28">
        {FORM_ENDPOINT ? (
          <div className="gutter max-w-4xl">
            <h2 className="h-big opens mb-10 origin-left">Send a message</h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="c-name" className="font-bold">
                  Your name
                </label>
                <input id="c-name" name="name" type="text" required autoComplete="name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="c-email" className="font-bold">
                  Email address
                </label>
                <input id="c-email" name="email" type="email" required autoComplete="email" className={inputClass} />
              </div>
              <div>
                <label htmlFor="c-reason" className="font-bold">
                  Reason
                </label>
                <select id="c-reason" name="reason" className={inputClass}>
                  {REASONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="c-message" className="font-bold">
                  Message
                </label>
                <textarea id="c-message" name="message" required rows={6} className={inputClass} />
              </div>
              <button type="submit" className="btn-ink" disabled={state === 'sending'}>
                {state === 'sending' ? 'Sending…' : 'Send message'}
              </button>
              <p aria-live="polite" className="font-display text-sm font-semibold">
                {state === 'sent' && <span className="text-plum">Message sent. Thank you. The team will respond.</span>}
                {state === 'error' && (
                  <span className="text-ink">
                    The message could not be sent. Please email{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="text-plum underline">
                      {CONTACT_EMAIL}
                    </a>{' '}
                    directly.
                  </span>
                )}
              </p>
            </form>
          </div>
        ) : (
          <>
            <h2 className="gutter h-big opens origin-left">Write to us about</h2>
            <ul className="mt-10">
              {REASONS.map((reason) => (
                <li key={reason} className="row-clip">
                  <div className="row-sweep gutter group transition-colors duration-300 focus-within:text-white [@media(hover:hover)]:hover:text-white">
                    <a
                      href={mailto(reason)}
                      className="h-mid block py-5 transition-transform duration-500 [@media(hover:hover)]:group-hover:translate-x-3"
                    >
                      {reason}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <p className="gutter mt-8 text-lg text-ink-mute">Tap one and your email app opens, ready to send.</p>
          </>
        )}
      </section>

      {(PRAYER_LINE_PHONE || PRAYER_LINE_EMAIL) && (
        <section className="gutter bg-gold-bright py-20 text-ink">
          <h2 className="h-big opens origin-left">Prayer line</h2>
          {PRAYER_LINE_PHONE && (
            <a href={`tel:${PRAYER_LINE_PHONE.replace(/\s/g, '')}`} className="h-mid mt-8 block">
              {PRAYER_LINE_PHONE}
            </a>
          )}
          {PRAYER_LINE_EMAIL && (
            <a href={`mailto:${PRAYER_LINE_EMAIL}`} className="h-mid mt-4 block break-words">
              {PRAYER_LINE_EMAIL}
            </a>
          )}
        </section>
      )}

      <section className="gutter bg-plum py-20 text-white lg:py-28">
        <h2 className="h-big opens origin-left">Host SOTM</h2>
        <p className="lede mt-6 max-w-2xl">
          To invite Apostle Segun or Pastor Funke Obadje, email your church or organisation, city, proposed dates and
          contact details. The team will respond with hosting guidelines.
        </p>
        <a href={mailto('Invitation to host SOTM')} className="btn-gold mt-9">
          Email an invitation
        </a>
      </section>
    </>
  )
}
