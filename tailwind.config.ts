import type { Config } from 'tailwindcss'

// Token warna "TKA MVP" (Figma BMC-TKA-TKAD). Satu-satunya tempat menyimpan warna:
// dipakai Tailwind lewat @config di src/index.css, dan bisa di-import dari kode TS
// (mis. untuk grafik) lewat `import { colors } from '../tailwind.config'`.
export const colors = {
  primary: '#2F6FED',
  success: '#16A34A',
  danger: '#DC2626',
  warning: '#F59E0B',
  canvas: '#F5F7FA',
  border: '#E5E7EB',
  text: '#1F2937',
  muted: '#6B7280',
} as const

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors,
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
} satisfies Config
