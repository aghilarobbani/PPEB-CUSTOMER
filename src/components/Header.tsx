import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import LogoutDialog from './auth/LogoutDialog'

// Header global Web Customer. Satu-satunya pembeda tampilan tamu dan orang tua yang sudah login:
// - tamu: tautan ke bagian beranda + tombol Masuk / Daftar gratis
// - sudah login: menu utama PRD 8.1 (Jadwal Try Out, Jadwal Saya, Rapor) + menu akun di avatar

const GUEST_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/#cara-kerja', label: 'Cara kerja' },
  { to: '/#jadwal', label: 'Jadwal' },
  { to: '/#rapor', label: 'Rapor & analisis' },
  { to: '/#faq', label: 'FAQ' },
]

const USER_LINKS = [
  { to: '/jadwal', label: 'Jadwal Try Out' },
  { to: '/jadwal-saya', label: 'Jadwal Saya' },
  { to: '/rapor', label: 'Rapor' },
]

const navLinkClass = 'text-sm text-muted transition-colors hover:text-text'
const userNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition-colors ${isActive ? 'font-semibold text-primary' : 'text-muted hover:text-text'}`

export default function Header() {
  const { me, isLoggedIn, isLoading } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = () => setMobileOpen(false)

  return (
    <header className="sticky top-0 z-30 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            T
          </span>
          <span className="text-lg font-bold text-text">Try Out TKA SD</span>
        </Link>

        {/* Saat token ada tapi /me belum dimuat, area kanan dikosongkan agar tidak berkedip. */}
        {isLoading ? null : (
          <>
            <nav aria-label="Menu utama" className="hidden items-center gap-7 md:flex">
              {isLoggedIn
                ? USER_LINKS.map((link) => (
                    <NavLink key={link.to} to={link.to} className={userNavLinkClass}>
                      {link.label}
                    </NavLink>
                  ))
                : GUEST_LINKS.map((link) => (
                    <Link key={link.to} to={link.to} className={navLinkClass}>
                      {link.label}
                    </Link>
                  ))}
            </nav>

            <div className="flex items-center gap-2.5">
              {isLoggedIn && me ? (
                <UserMenu name={me.user.name} email={me.user.email} />
              ) : (
                <div className="hidden items-center gap-2.5 sm:flex">
                  <Link
                    to="/masuk"
                    className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-canvas"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/daftar"
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                  >
                    Daftar gratis
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                className="flex size-9 items-center justify-center rounded-lg border bg-white text-text md:hidden"
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-5">
                  {mobileOpen ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      {mobileOpen && !isLoading ? (
        <nav id="mobile-menu" aria-label="Menu utama" className="border-t px-4 py-3 md:hidden">
          <ul className="flex flex-col gap-1">
            {(isLoggedIn ? USER_LINKS : GUEST_LINKS).map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={closeMobile} className="block rounded-lg px-3 py-2 text-sm text-text hover:bg-canvas">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {isLoggedIn ? null : (
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:hidden">
              <Link to="/masuk" onClick={closeMobile} className="rounded-lg border px-4 py-2 text-center text-sm font-semibold">
                Masuk
              </Link>
              <Link to="/daftar" onClick={closeMobile} className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-semibold text-white">
                Daftar gratis
              </Link>
            </div>
          )}
        </nav>
      ) : null}
    </header>
  )
}

/** "Bu Sari" → "BS", "Sari" → "SA". */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

const menuItemBase = 'block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-canvas'
const menuItemClass = `${menuItemBase} text-text`

// Menu akun (PRD 8.1 "Akun"): Profil, Ubah password, Keluar.
function UserMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu akun ${name}`}
        className="flex items-center gap-2.5 rounded-full py-1 pr-1 pl-1 transition-colors hover:bg-canvas sm:pr-2"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {initials(name)}
        </span>
        <span className="hidden max-w-40 truncate text-sm font-medium text-text sm:block">{name}</span>
        <svg
          viewBox="0 0 10 6"
          className={`hidden size-2 text-muted transition-transform sm:block ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          <path d="M0 0h10L5 6z" fill="currentColor" />
        </svg>
      </button>

      {open ? (
        <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border bg-white py-1 shadow-lg">
          <div className="border-b px-4 py-3">
            <p className="truncate text-sm font-semibold text-text">{name}</p>
            <p className="truncate text-xs text-muted">{email}</p>
          </div>
          <div className="border-b py-1">
            <Link to="/profil" role="menuitem" onClick={close} className={menuItemClass}>
              Profil
            </Link>
            <Link to="/ubah-password" role="menuitem" onClick={close} className={menuItemClass}>
              Ubah password
            </Link>
          </div>
          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close()
                setConfirmLogout(true)
              }}
              className={`${menuItemBase} text-danger`}
            >
              Keluar
            </button>
          </div>
        </div>
      ) : null}

      <LogoutDialog open={confirmLogout} onClose={() => setConfirmLogout(false)} />
    </div>
  )
}
