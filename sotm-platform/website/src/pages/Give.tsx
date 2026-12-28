import Seo from '../components/Seo'
import Stage from '../components/Stage'
import { GIVING, LINKS, ZELLE_PAYPAL_EMAIL } from '../data'

export default function Give() {
  return (
    <>
      <Seo
        title="Give"
        description="Sow into the work of Segun Obadje Teaching Ministries. Giving details for Naira, Dollars and Pounds, plus Zelle and PayPal."
      />

      <Stage
        title="Give"
        tone="gold"
        cutout={{ name: 'portrait-grey-suit', alt: 'Apostle Segun Obadje', at: '70%' }}
        lede="Thank you for giving to the work of the ministry."
      >
        {LINKS.onlineGiving && (
          <a href={LINKS.onlineGiving} target="_blank" rel="noopener noreferrer" className="btn-ink">
            Give on Paystack
          </a>
        )}
        <a href="#transfer" className="link">
          Bank transfer
        </a>
      </Stage>

      <section id="transfer" className="gutter scroll-mt-10 bg-white py-20 lg:py-28">
        <h2 className="h-big opens origin-left">Bank transfer</h2>
        <ul className="mt-14 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          {GIVING.map((account) => (
            <li key={`${account.bank}-${account.accountNumber}`}>
              <h3 className="text-xl font-bold text-plum">
                {account.bank}, {account.currency}
              </h3>
              <p className="mt-2 select-all font-extrabold tabular-nums leading-none tracking-[-0.03em] [font-size:clamp(2.3rem,4.9vw,4.9rem)]">
                <span className="sr-only">Account number </span>
                {account.accountNumber}
              </p>
              <p className="mt-3 text-lg font-semibold">{account.accountName}</p>
              {account.extra && <p className="mt-1 text-lg text-ink-mute">{account.extra}</p>}
            </li>
          ))}
          <li className="lg:col-span-2">
            <h3 className="text-xl font-bold text-plum">Zelle &amp; PayPal</h3>
            <p className="mt-2 select-all break-words font-extrabold leading-none tracking-[-0.03em] [font-size:clamp(1.6rem,4.9vw,4.9rem)]">
              {ZELLE_PAYPAL_EMAIL}
            </p>
            <p className="mt-3 text-lg text-ink-mute">Reference: SOTM Partnership</p>
          </li>
        </ul>
      </section>

      <section className="gutter bg-plum py-20 text-white lg:py-32">
        <blockquote className="h-mid max-w-5xl !leading-[1.15]">
          &ldquo;Not because I desire a gift: but I desire fruit that may abound to your account.&rdquo;
        </blockquote>
        <p className="mt-5 text-lg font-bold text-gold-bright">Philippians 4:17</p>
      </section>
    </>
  )
}
