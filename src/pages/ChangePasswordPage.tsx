import { useState } from 'react'
import type { FormEvent } from 'react'
import Container from '../components/Container'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import LogoutDialog from '../components/auth/LogoutDialog'
import { useChangePassword } from '../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../lib/apiError'

// Menu Akun (PRD 8.1, WC-04): ubah password dan keluar.

type Field = 'current_password' | 'password' | 'password_confirmation'
type Errors = Partial<Record<Field, string>>

const EMPTY: Record<Field, string> = { current_password: '', password: '', password_confirmation: '' }

function validate(form: Record<Field, string>): Errors {
  const errors: Errors = {}
  if (!form.current_password) errors.current_password = 'Password saat ini wajib diisi.'
  if (!form.password) errors.password = 'Password baru wajib diisi.'
  else if (form.password.length < 8) errors.password = 'Password minimal 8 karakter.'
  else if (form.current_password && form.password === form.current_password)
    errors.password = 'Password baru harus berbeda dari password saat ini.'
  if (!form.password_confirmation) errors.password_confirmation = 'Ulangi password baru.'
  else if (form.password && form.password_confirmation !== form.password)
    errors.password_confirmation = 'Password tidak sama.'
  return errors
}

export default function ChangePasswordPage() {
  return (
    <Container className="py-10 sm:py-12">
      <h1 className="text-3xl font-bold text-text">Ubah password</h1>
      <p className="mt-2 text-muted">Ganti password akun orang tua.</p>

      <div className="mt-6 flex max-w-xl flex-col gap-6">
        <ChangePasswordForm />
        <LogoutCard />
      </div>
    </Container>
  )
}

function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState<string | null>(null)
  const change = useChangePassword()

  const set = (field: Field) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setSuccess(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    change.mutate(form, {
      onSuccess: (data) => {
        setForm(EMPTY)
        setSuccess(`${data.message} Perangkat lain yang memakai akun ini perlu masuk ulang.`)
      },
      onError: (error) => setErrors(getFieldErrors(error)),
    })
  }

  const formError = change.isError && Object.keys(errors).length === 0 ? getErrorMessage(change.error) : null

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-xl border bg-white p-6">
      {success ? (
        <p role="status" className="rounded-lg border border-success/20 bg-success/10 px-3.5 py-2.5 text-sm text-success">
          {success}
        </p>
      ) : null}
      {formError ? (
        <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <Input
        label="Password saat ini"
        type="password"
        name="current_password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={form.current_password}
        onChange={(event) => set('current_password')(event.target.value)}
        error={errors.current_password}
      />
      <Input
        label="Password baru"
        type="password"
        name="password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        value={form.password}
        onChange={(event) => set('password')(event.target.value)}
        error={errors.password}
      />
      <Input
        label="Ulangi password baru"
        type="password"
        name="password_confirmation"
        autoComplete="new-password"
        placeholder="Ketik ulang password"
        value={form.password_confirmation}
        onChange={(event) => set('password_confirmation')(event.target.value)}
        error={errors.password_confirmation}
      />

      <div className="flex justify-end">
        <Button type="submit" disabled={change.isPending} className="font-semibold">
          {change.isPending ? 'Menyimpan…' : 'Simpan password'}
        </Button>
      </div>
    </form>
  )
}

function LogoutCard() {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <section className="rounded-xl border bg-white p-6">
      <h2 className="text-lg font-semibold text-text">Keluar dari akun</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Kamu perlu masuk lagi dengan email dan password untuk membuka jadwal dan rapor.
      </p>
      <Button variant="danger-outline" className="mt-4 font-semibold" onClick={() => setConfirmOpen(true)}>
        Keluar
      </Button>
      <LogoutDialog open={confirmOpen} onClose={() => setConfirmOpen(false)} />
    </section>
  )
}
