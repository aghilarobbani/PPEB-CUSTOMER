import { Link } from 'react-router'
import { SITE } from '../constants/site'
import Container from './Container'

const MENU = [
  { to: '/jadwal', label: 'Jadwal try out' },
  { to: '/#cara-kerja', label: 'Cara kerja' },
  { to: '/#rapor', label: 'Rapor & analisis' },
  { to: '/#faq', label: 'FAQ' },
]

// Footer global Web Customer (tidak tampil di Ruang Try Out yang layar penuh).
export default function Footer() {
  return (
    <footer className="bg-text text-white">
      <Container className="grid gap-10 py-12 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div className="max-w-sm">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold">T</span>
            <span className="text-lg font-bold">{SITE.name}</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-white/70">{SITE.tagline}</p>
        </div>

        <nav aria-label="Menu footer">
          <h2 className="text-sm font-semibold">Menu</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-white/70">
            {MENU.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold">Kontak</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-white/70">
            <li>WhatsApp admin: {SITE.contact.whatsapp}</li>
            <li>
              Email:{' '}
              <a href={`mailto:${SITE.contact.email}`} className="transition-colors hover:text-white">
                {SITE.contact.email}
              </a>
            </li>
            <li>{SITE.contact.location}</li>
          </ul>
        </div>
      </Container>
    </footer>
  )
}
