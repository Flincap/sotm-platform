import Marked from '../components/Mark'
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
        look="navy"
        lines={['Give']}
        cutout={{ name: 'grey-suit-looking-left', alt: 'Apostle Segun Obadje smiling', at: '74%' }}
        lede="Thank you for giving to the work of the ministry."
      >
        {LINKS.onlineGiving && (
          <a href={LINKS.onlineGiving} target="_blank" rel="noopener noreferrer" className="btn-sun">
            Give on Paystack
          </a>
        )}
        <a href="#transfer" className="link">
          Bank transfer
        </a>
      </Stage>

      <section id="transfer" className="gutter scroll-mt-7 look-page py-12 lg:py-16">
        <h2 className="h-big draws">
          <Marked text="Bank *transfer*" />
        </h2>
        <ul className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-2">
          {GIVING.map((account) => (
            <li key={`${account.bank}-${account.accountNumber}`}>
              <h3 className="text-lg font-bold text-navy">
                {account.bank}, {account.currency}
              </h3>
              <p className="mt-2 select-all font-bold tabular-nums leading-none tracking-[-0.03em] [font-size:clamp(1.9rem,3.3vw,3rem)]">
                <span className="sr-only">Account number </span>
                {account.accountNumber}
              </p>
              <p className="mt-3 text-lg font-semibold">{account.accountName}</p>
              {account.extra && <p className="mt-1 text-lg text-navy-mute">{account.extra}</p>}
            </li>
          ))}
          <li className="lg:col-span-2">
            <h3 className="text-lg font-bold text-navy">Zelle &amp; PayPal</h3>
            <p className="mt-2 select-all break-words font-bold leading-none tracking-[-0.03em] [font-size:clamp(1.35rem,3.3vw,3rem)]">
              {ZELLE_PAYPAL_EMAIL}
            </p>
            <p className="mt-3 text-lg text-navy-mute">Reference: SOTM Partnership</p>
          </li>
        </ul>
      </section>

      <section className="gutter look-page pb-14">
        <span aria-hidden="true" className="line-in mb-8 block h-[2px] bg-navy" />
        <blockquote className="h-mid draws max-w-4xl">
          &ldquo;Not that I seek the gift, but I seek <Marked text="*the fruit that abounds*" /> to your account.&rdquo;
        </blockquote>
        <p className="mt-5 font-bold">Philippians 4:17, NKJV</p>
      </section>
    </>
  )
}
