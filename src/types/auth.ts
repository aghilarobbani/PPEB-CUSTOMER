// Bentuk data dari Backend (UserResource, AuthController@me).

export interface User {
  id: number
  role: 'customer' | 'admin'
  name: string
  email: string
  phone: string | null
  is_active: boolean
  last_login_at: string | null
  created_at: string | null
}

export interface Student {
  id: number
  full_name: string | null
  nickname: string | null
  school_name: string | null
  grade: number | null
}

/** GET /me */
export interface Me {
  user: User
  student: Student | null
  profile_complete: boolean
}

/** POST /auth/login dan /auth/register */
export interface TokenPayload {
  token: string
  token_type: 'Bearer'
  expires_at: string | null
  user: User
}

/** GET/PUT /profile (WC-03) */
export interface Profile {
  parent: {
    name: string
    email: string
    phone: string | null
    data_consent_at: string | null
  }
  student: Student
  /** RB-05: tombol Daftar try out aktif hanya jika true. */
  is_complete: boolean
}

export interface ProfileInput {
  parent: { name: string; phone: string }
  student: { full_name: string; nickname: string; school_name: string; grade: number }
}
