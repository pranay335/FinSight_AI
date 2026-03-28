import { useState } from 'react'

export default function Tooltip({ content, children, className = '' }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open ? (
        <div
          className="absolute z-50 left-1/2 -translate-x-1/2 top-full mt-2 w-64 bg-white border border-fs-border rounded-lg shadow-md p-2.5 text-[11px] leading-relaxed text-fs-text-2"
          role="tooltip"
        >
          {content}
        </div>
      ) : null}
    </div>
  )
}
