import type { ReactNode } from 'react'

// Teks soal dari Admin berupa teks biasa dengan penanda **tebal**, *miring*, __garis bawah__
// (QuestionEditor PPEB-ADMIN). Dirender sebagai elemen React, tanpa innerHTML.
const TOKEN = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g

function renderInline(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, index) => {
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.length > 4 && part.startsWith('__') && part.endsWith('__')) return <u key={index}>{part.slice(2, -2)}</u>
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>
    return part
  })
}

/** Baris baru dipertahankan (whitespace-pre-line). */
export default function RichText({ text, className = '' }: { text: string; className?: string }) {
  return <div className={`whitespace-pre-line ${className}`.trim()}>{renderInline(text)}</div>
}
