import { useLogout } from '../../hooks/useAuth'
import ConfirmDialog from '../ui/ConfirmDialog'

/** Konfirmasi keluar (WC-04). Dipakai menu akun di Header dan halaman Ubah password. */
export default function LogoutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const logout = useLogout()

  return (
    <ConfirmDialog
      open={open}
      title="Keluar dari akun?"
      description="Kamu bisa masuk lagi kapan saja dengan email dan password."
      confirmLabel="Ya, keluar"
      isPending={logout.isPending}
      onCancel={onClose}
      // useLogout sendiri yang membersihkan sesi dan pindah ke /masuk.
      onConfirm={() => logout.mutate()}
    />
  )
}
