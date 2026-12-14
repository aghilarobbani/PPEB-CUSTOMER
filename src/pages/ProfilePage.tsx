import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import Container from '../components/Container'
import Button from '../components/ui/Button'
import Checkbox from '../components/ui/Checkbox'
import Input from '../components/ui/Input'
import Notice, { noticeActionClass } from '../components/ui/Notice'
import Select from '../components/ui/Select'
import { useProfile, useUpdateProfile } from '../hooks/useProfile'
import { getErrorMessage, getFieldErrors } from '../lib/apiError'
import { normalizePhone, validatePhone } from '../lib/phone'
import type { Profile } from '../types/auth'

// WC-03: data orang tua dan anak. Tidak ada onboarding terpisah; tombol Daftar try out
// baru aktif setelah profil lengkap (RB-05). Satu akun = satu anak. Email tidak bisa diubah.

interface FormState {
  name: string
  phone: string
  fullName: string
  nickname: string
  schoolName: string
  grade: string
}

/** Kunci error mengikuti nama isian backend (UpdateProfileRequest) agar error 422 langsung terpasang. */
type Errors = Partial<
  Record<'parent.name' | 'parent.phone' | 'student.full_name' | 'student.nickname' | 'student.school_name' | 'student.grade', string>
>

const GRADE_OPTIONS = [6, 5, 4, 3, 2, 1].map((grade) => ({ value: String(grade), label: String(grade) }))

function toForm(profile: Profile): FormState {
  return {
    name: profile.parent.name ?? '',
    phone: profile.parent.phone ?? '',
    fullName: profile.student.full_name ?? '',
    nickname: profile.student.nickname ?? '',
    schoolName: profile.student.school_name ?? '',
    grade: String(profile.student.grade ?? 6), // default kelas 6
  }
}

function validate(form: FormState): Errors {
  const errors: Errors = {}
  const required = (value: string, max: number, label: string) =>
    !value.trim() ? `${label} wajib diisi.` : value.trim().length > max ? `${label} maksimal ${max} karakter.` : undefined

  errors['parent.name'] = required(form.name, 150, 'Nama orang tua')
  errors['parent.phone'] = validatePhone(form.phone)
  errors['student.full_name'] = required(form.fullName, 150, 'Nama lengkap anak')
  errors['student.nickname'] = required(form.nickname, 50, 'Nama panggilan')
  errors['student.school_name'] = required(form.schoolName, 150, 'Asal sekolah')
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as Errors
}

/** Bagian mana yang belum lengkap, dari data yang sudah tersimpan (sama dengan v_profile_status). */
function incompleteMessage(profile: Profile): string {
  const filled = (value: string | null | undefined) => (value ?? '').trim() !== ''
  const parentDone = filled(profile.parent.name) && filled(profile.parent.phone)
  const studentDone =
    filled(profile.student.full_name) &&
    filled(profile.student.nickname) &&
    filled(profile.student.school_name) &&
    profile.student.grade != null

  const subject =
    !parentDone && !studentDone ? 'Data orang tua dan anak' : !parentDone ? 'Data orang tua' : 'Data anak'
  return `${subject} belum lengkap. Lengkapi dulu supaya tombol Daftar try out aktif.`
}

export default function ProfilePage() {
  const profile = useProfile()

  return (
    <Container className="py-10 sm:py-12">
      <h1 className="text-3xl font-bold text-text">Profil</h1>
      <p className="mt-2 text-muted">Data orang tua dan anak. Wajib lengkap sebelum bisa mendaftar try out.</p>

      {profile.isPending ? (
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2" aria-busy="true" aria-label="Memuat profil">
          <div className="h-72 animate-pulse rounded-xl border bg-white" />
          <div className="h-96 animate-pulse rounded-xl border bg-white" />
        </div>
      ) : profile.isError ? (
        <div role="alert" className="mt-8 rounded-xl border bg-white p-6">
          <p className="text-sm text-danger">{getErrorMessage(profile.error, 'Profil gagal dimuat.')}</p>
          <Button variant="secondary" className="mt-4" onClick={() => void profile.refetch()}>
            Coba lagi
          </Button>
        </div>
      ) : (
        <>
          {profile.data.is_complete ? (
            <Notice
              tone="success"
              className="mt-6"
              action={
                <Link to="/jadwal" className={noticeActionClass}>
                  Lihat jadwal try out
                </Link>
              }
            >
              Profil tersimpan. Sekarang kamu bisa mendaftar try out.
            </Notice>
          ) : (
            <Notice tone="warning" className="mt-6">
              {incompleteMessage(profile.data)}
            </Notice>
          )}

          {/* key: form diisi ulang dari data server setiap kali profil tersimpan. */}
          <ProfileForm key={profile.dataUpdatedAt} profile={profile.data} />
        </>
      )}
    </Container>
  )
}

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-white p-6">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      {description ? <p className="mt-1.5 text-xs text-muted">{description}</p> : null}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const initial = toForm(profile)
  const [form, setForm] = useState<FormState>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const update = useUpdateProfile()

  const isDirty = (Object.keys(initial) as (keyof FormState)[]).some((key) => initial[key] !== form[key])

  const set = (key: keyof FormState) => (value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleCancel = () => {
    setForm(initial)
    setErrors({})
    update.reset()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    update.mutate(
      {
        parent: { name: form.name.trim(), phone: normalizePhone(form.phone) },
        student: {
          full_name: form.fullName.trim(),
          nickname: form.nickname.trim(),
          school_name: form.schoolName.trim(),
          grade: Number(form.grade),
        },
      },
      { onError: (error) => setErrors(getFieldErrors(error) as Errors) },
    )
  }

  const formError = update.isError && Object.keys(errors).length === 0 ? getErrorMessage(update.error) : null

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6">
      {formError ? (
        <p role="alert" className="mb-6 rounded-lg border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="grid items-start gap-6 md:grid-cols-2">
        <Card title="Data orang tua">
          <Input
            label="Nama orang tua"
            name="parent_name"
            autoComplete="name"
            placeholder="Contoh: Sari Wulandari"
            value={form.name}
            onChange={(event) => set('name')(event.target.value)}
            error={errors['parent.name']}
          />
          <Input
            label="Email (tidak bisa diubah)"
            type="email"
            name="email"
            value={profile.parent.email}
            readOnly
            aria-readonly="true"
          />
          <Input
            label="Nomor WhatsApp"
            type="tel"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="08xx-xxxx-xxxx"
            value={form.phone}
            onChange={(event) => set('phone')(event.target.value)}
            error={errors['parent.phone']}
          />
        </Card>

        <Card title="Data anak" description="Satu akun untuk satu anak.">
          <Input
            label="Nama lengkap anak"
            name="student_full_name"
            autoComplete="off"
            placeholder="Contoh: Bima Pratama"
            value={form.fullName}
            onChange={(event) => set('fullName')(event.target.value)}
            error={errors['student.full_name']}
          />
          <Input
            label="Nama panggilan"
            name="student_nickname"
            autoComplete="off"
            placeholder="Contoh: Bima"
            value={form.nickname}
            onChange={(event) => set('nickname')(event.target.value)}
            error={errors['student.nickname']}
          />
          <Input
            label="Asal sekolah"
            name="student_school"
            autoComplete="off"
            placeholder="Contoh: SD Negeri 3 Denpasar"
            value={form.schoolName}
            onChange={(event) => set('schoolName')(event.target.value)}
            error={errors['student.school_name']}
          />
          <Select
            label="Kelas"
            name="student_grade"
            options={GRADE_OPTIONS}
            value={form.grade}
            onChange={(event) => set('grade')(event.target.value)}
            error={errors['student.grade']}
          />
          {/* Persetujuan diberikan saat registrasi (WC-01) dan tercatat di backend; di sini hanya ditampilkan. */}
          <Checkbox
            checked={profile.parent.data_consent_at !== null}
            readOnly
            label="Persetujuan pemrosesan data anak (diberikan saat daftar akun)"
          />
        </Card>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={handleCancel} disabled={!isDirty || update.isPending}>
          Batal
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? 'Menyimpan…' : 'Simpan profil'}
        </Button>
      </div>
    </form>
  )
}
