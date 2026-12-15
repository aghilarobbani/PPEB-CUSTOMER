import type { KeyboardEvent } from 'react'

export interface TabItem<T extends string = string> {
  value: T
  label: string
  count?: number
  disabled?: boolean
}

export type TabsVariant = 'pill' | 'underline'

export interface TabsProps<T extends string = string> {
  tabs: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  variant?: TabsVariant
  ariaLabel?: string
  className?: string
}

export default function Tabs<T extends string = string>({
  tabs,
  value,
  onChange,
  variant = 'pill',
  ariaLabel = 'Navigasi tab',
  className = '',
}: TabsProps<T>) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    const enabledIndices = tabs
      .map((tab, index) => (tab.disabled ? -1 : index))
      .filter((index) => index !== -1)

    if (enabledIndices.length === 0) return

    const pos = enabledIndices.indexOf(currentIndex)
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') {
      nextIndex = enabledIndices[(pos + 1) % enabledIndices.length]
    } else if (event.key === 'ArrowLeft') {
      nextIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]
    } else if (event.key === 'Home') {
      nextIndex = enabledIndices[0]
    } else if (event.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1]
    }

    if (nextIndex !== null) {
      event.preventDefault()
      onChange(tabs[nextIndex].value)
      const parent = event.currentTarget.parentElement
      const buttons = parent?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      buttons?.[nextIndex]?.focus()
    }
  }

  const containerClass =
    variant === 'underline'
      ? 'flex items-center gap-6 overflow-x-auto border-b border-border'
      : 'flex items-center gap-2 overflow-x-auto pb-0.5'

  return (
    <div role="tablist" aria-label={ariaLabel} className={`${containerClass} ${className}`.trim()}>
      {tabs.map((tab, index) => {
        const isActive = tab.value === value

        const itemClass =
          variant === 'underline'
            ? isActive
              ? 'border-b-2 border-primary pb-2.5 text-sm font-medium text-primary whitespace-nowrap'
              : 'border-b-2 border-transparent pb-2.5 text-sm font-medium text-muted whitespace-nowrap hover:text-text'
            : isActive
              ? 'rounded-full border border-transparent bg-primary/10 px-4 py-1.5 text-[13px] font-medium text-primary whitespace-nowrap'
              : 'rounded-full border border-border bg-white px-4 py-1.5 text-[13px] font-medium text-muted whitespace-nowrap hover:bg-canvas hover:text-text'

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => {
              if (!tab.disabled) {
                onChange(tab.value)
              }
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 ${itemClass}`}
          >
            {tab.label}
            {tab.count !== undefined ? ` (${tab.count})` : ''}
          </button>
        )
      })}
    </div>
  )
}
