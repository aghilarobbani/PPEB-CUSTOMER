import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import Button from '../../components/ui/Button'
import Checkbox from '../../components/ui/Checkbox'
import Input from '../../components/ui/Input'
import { useRegister } from '../../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../../lib/apiError'
import { normalizePhone, validatePhone } from '../../lib/phone'

// WC-01: registrasi akun orang tua. Data anak dilengkapi nanti di Profil (WC-03).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Field = 'name' | 'email' | 'phone' | 'password' | 'data_consent'
type Errors = Partial<Record<Field, string>>

interface FormState {
  name: string
  email: string
  phone: string
  password: string
  dataConsent: boolean
}

function validate(form: FormState): Errors {
  const errors: Errors = {}
  if (!form.name.trim()) errors.name = 'Nama orang tua wajib diisi.'
  else if (form.name.trim().length > 150) errors.name = 'Nama maksimal 150 karakter.'

  if (!form.email.trim()) errors.email = 'Email wajib diisi.'
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Format email tidak valid.'

  const phoneError = validatePhone(form.phone)
  if (phoneError) errors.phone = phoneError

  if (!form.password) errors.password = 'Password wajib diisi.'
  else if (form.password.length < 8) errors.password = 'Password minimal 8 karakter.'

  if (!form.dataConsent) errors.data_consent = 'Persetujuan pemrosesan data anak wajib dicentang.'
  return errors
}

export default function RegisterPage() {
  const [form, setForm] = useState<FormState>({ name: '', email: '', phone: '', password: '', dataConsent: false })
  const [errors, setErrors] = useState<Errors>({})
  // WC-02: setelah daftar pindah ke /cek-email; login baru bisa setelah email diverifikasi.
  const register = useRegister()

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    register.mutate(
      {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: normalizePhone(form.phone),
        password: form.password,
        data_consent: form.dataConsent,
      },
      { onError: (error) => setErrors(getFieldErrors(error)) },
    )
  }

  const formError = register.isError && Object.keys(errors).length === 0 ? getErrorMessage(register.error) : null

  return (
    <AuthCard size="md" title="Daftar akun orang tua" description="Gratis. Data anak dilengkapi nanti di halaman Profil.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError ? (
          <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
            {formError}
          </p>
        ) : null}

        <Input
          label="Nama orang tua"
          name="name"
          autoComplete="name"
          placeholder="Contoh: Sari Wulandari"
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
          error={errors.name}
          autoFocus
        />

        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />

        <Input
          label="Nomor WhatsApp"
          type="tel"
          name="phone"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xx-xxxx-xxxx"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
          error={errors.phone}
        />

        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          value={form.password}
          onChange={(event) => update('password', event.target.value)}
          error={errors.password}
        />

        <Checkbox
          name="data_consent"
          checked={form.dataConsent}
          onChange={(event) => update('dataConsent', event.target.checked)}
          error={errors.data_consent}
          label="Saya menyetujui pemrosesan data anak untuk keperluan try out dan rapor sesuai kebijakan privasi."
        />

        <Button type="submit" disabled={register.isPending} className="w-full font-semibold">
          {register.isPending ? 'Memproses…' : 'Buat akun'}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs leading-relaxed text-muted">
        Setelah daftar, kami kirim link verifikasi ke email kamu. Pastikan alamatnya benar.
      </p>

      <p className="mt-5 text-center text-sm text-muted">
        Sudah punya akun?{' '}
        <Link to="/masuk" className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </AuthCard>
  )
}
