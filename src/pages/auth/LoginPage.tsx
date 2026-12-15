import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useLogin } from '../../hooks/useAuth'
import type { CheckEmailState } from '../../hooks/useAuth'
import { getErrorCode, getErrorMessage, getFieldErrors } from '../../lib/apiError'
import { safeRedirectPath } from '../../lib/auth-redirect'

// WC-04: login orang tua dengan email dan password.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = Partial<Record<'email' | 'password', string>>

function validate(email: string, password: string): Errors {
  const errors: Errors = {}
  if (!email.trim()) errors.email = 'Email wajib diisi.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Format email tidak valid.'
  if (!password) errors.password = 'Password wajib diisi.'
  return errors
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const location = useLocation()
  // Kembali ke halaman yang tadi dituju sebelum diarahkan ke login (lihat RequireAuth).
  const login = useLogin(safeRedirectPath((location.state as { from?: unknown } | null)?.from))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(email, password)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    login.mutate(
      { email: email.trim(), password },
      { onError: (error) => setErrors(getFieldErrors(error)) },
    )
  }

  const formError = login.isError && Object.keys(errors).length === 0 ? getErrorMessage(login.error) : null
  const notVerified = getErrorCode(login.error) === 'email_not_verified' // WC-02

  return (
    <AuthCard title="Masuk" description="Masuk dengan email dan password akun orang tua.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError ? (
          <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            {formError}
            {notVerified ? (
              <>
                {' '}
                <Link
                  to="/cek-email"
                  state={{ email: login.variables?.email ?? email.trim() } satisfies CheckEmailState}
                  className="font-semibold underline"
                >
                  Kirim ulang email verifikasi
                </Link>
              </>
            ) : null}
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
          error={errors.email}
          autoFocus
        />

        <div>
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <div className="mt-3 text-right">
            <Link to="/lupa-password" className="text-sm font-medium text-primary hover:underline">
              Lupa password?
            </Link>
          </div>
        </div>

        <Button type="submit" disabled={login.isPending} className="w-full font-semibold">
          {login.isPending ? 'Memproses…' : 'Masuk'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Belum punya akun?{' '}
        <Link to="/daftar" className="font-semibold text-primary hover:underline">
          Daftar gratis
        </Link>
      </p>
    </AuthCard>
  )
}
