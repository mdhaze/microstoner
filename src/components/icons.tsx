export function LogoMark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#f3efe4" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="#1e3b32" strokeWidth="1.7" />
      <circle cx="16" cy="16" r="2.5" fill="#c47a2c" />
    </svg>
  )
}

export function EmptyMark() {
  return (
    <svg className="empty-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#1e3b32" />
      <circle cx="32" cy="32" r="16" fill="none" stroke="#f3efe4" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="5.5" fill="#e0a15a" />
    </svg>
  )
}

export function LogIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="17" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function CompareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M5 19V10M12 19V5M19 19v-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
