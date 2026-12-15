import axios from 'axios'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useResetPassword } from '../../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../../lib/apiError'

// WC-05: halaman tujuan link email, /atur-ulang-password?token=…&email=… (dibentuk backend).
// Dua layar: form "Buat password baru" lalu "Password berhasil diubah".

type Errors = Partial<Record<'password' | 'password_confirmation', string>>

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''

  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const reset = useResetPassword()

  if (!token || !email) {
    return (
      <AuthCard
        icon={<span className="text-2xl font-bold">!</span>}
        iconTone="danger"
        title="Link tidak valid"
        description="Link atur ulang password tidak lengkap. Minta link baru lewat halaman Lupa password."
      >
        <Link
          to="/lupa-password"
          className="block w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
        >
          Minta link baru
        </Link>
      </AuthCard>
    )
  }

  if (reset.isSuccess) {
    return (
      <AuthCard
        icon={
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-5" aria-hidden="true">
            <path d="M5 10.5l3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
        iconTone="success"
        title="Password berhasil diubah"
        description="Silakan masuk dengan password baru."
      >
        <Link
          to="/masuk"
          replace
          className="block w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
        >
          Masuk
        </Link>
      </AuthCard>
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Errors = {}
    if (!password) nextErrors.password = 'Password baru wajib diisi.'
    else if (password.length < 8) nextErrors.password = 'Password minimal 8 karakter.'
    if (!confirmation) nextErrors.password_confirmation = 'Ulangi password baru.'
    else if (password && confirmation !== password) nextErrors.password_confirmation = 'Password tidak sama.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    reset.mutate(
      { token, email, password, password_confirmation: confirmation },
      {
        onError: (error) => setErrors(getFieldErrors(error)),
      },
    )
  }

  const formError = reset.isError && Object.keys(errors).length === 0 ? getErrorMessage(reset.error) : null
  // 422 tanpa error per isian = token salah atau kedaluwarsa (lihat PasswordResetController@reset).
  const tokenRejected = formError !== null && axios.isAxiosError(reset.error) && reset.error.response?.status === 422

  return (
    <AuthCard title="Buat password baru" description="Password minimal 8 karakter.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError ? (
          <div role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            {formError}
            {tokenRejected ? (
              <>
                {' '}
                <Link to="/lupa-password" className="font-semibold underline">
                  Minta link baru
                </Link>
              </>
            ) : null}
          </div>
        ) : null}

        <Input
          label="Password baru"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          autoFocus
        />

        <Input
          label="Ulangi password baru"
          type="password"
          name="password_confirmation"
          autoComplete="new-password"
          placeholder="Ketik ulang password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          error={errors.password_confirmation}
        />

        <Button type="submit" disabled={reset.isPending} className="w-full font-semibold">
          {reset.isPending ? 'Menyimpan…' : 'Simpan password'}
        </Button>
      </form>
    </AuthCard>
  )
}
