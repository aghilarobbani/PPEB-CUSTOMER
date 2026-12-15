import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useForgotPassword } from '../../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../../lib/apiError'

// WC-05: minta link atur ulang password lewat email (berlaku 60 menit, sekali pakai).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Sama dengan `auth.passwords.users.throttle` di backend. */
const RESEND_COOLDOWN_SECONDS = 60

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const forgot = useForgotPassword()

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const send = (target: string) => {
    forgot.mutate(target, {
      onSuccess: () => {
        setSentTo(target)
        setCooldown(RESEND_COOLDOWN_SECONDS)
      },
      onError: (err) => setError(getFieldErrors(err).email),
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const target = email.trim()
    const nextError = !target
      ? 'Email wajib diisi.'
      : !EMAIL_PATTERN.test(target)
        ? 'Format email tidak valid.'
        : undefined
    setError(nextError)
    if (!nextError) send(target)
  }

  const formError = forgot.isError && !error ? getErrorMessage(forgot.error) : null

  if (sentTo) {
    return (
      <AuthCard
        icon={<span className="text-2xl font-bold">@</span>}
        title="Cek email kamu"
        description={
          <>
            Jika <span className="font-medium text-text">{sentTo}</span> terdaftar, link reset sudah dikirim ke sana.
            Link berlaku 60 menit dan hanya bisa dipakai sekali.
          </>
        }
      >
        {formError ? (
          <p role="alert" className="mb-4 rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            {formError}
          </p>
        ) : null}

        <Link
          to="/masuk"
          className="block w-full rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas"
        >
          Kembali ke Masuk
        </Link>

        <p className="mt-5 text-xs text-muted" aria-live="polite">
          Belum menerima?{' '}
          {cooldown > 0 ? (
            `Kirim ulang dalam ${cooldown} detik`
          ) : (
            <button
              type="button"
              onClick={() => send(sentTo)}
              disabled={forgot.isPending}
              className="font-semibold text-primary hover:underline disabled:opacity-50"
            >
              {forgot.isPending ? 'Mengirim…' : 'Kirim ulang'}
            </button>
          )}
        </p>
        <p className="mt-2 text-xs text-muted">Periksa juga folder spam.</p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Lupa password" description="Masukkan email akunmu. Kami kirim link untuk membuat password baru.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError ? (
          <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            {formError}
          </p>
        ) : null}

        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={error}
          autoFocus
        />

        <Button type="submit" disabled={forgot.isPending} className="w-full font-semibold">
          {forgot.isPending ? 'Mengirim…' : 'Kirim link reset'}
        </Button>
      </form>

      <p className="mt-6 text-center">
        <Link to="/masuk" className="text-sm font-medium text-primary hover:underline">
          ← Kembali ke Masuk
        </Link>
      </p>
    </AuthCard>
  )
}
