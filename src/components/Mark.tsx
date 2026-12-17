/** The Study mark: a drawn ∫ on the accent square. Same geometry as public/favicon.svg; keep the two in sync. */
export default function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" width="1.25em" height="1.25em" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#2457c5" />
      <path d="M21.7 8C21.3 5.3 17.7 4.9 16.9 8.2L15.1 23.8C14.3 27.1 10.7 26.7 10.3 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="21.55" cy="8.45" r="1.65" fill="#fff" />
      <circle cx="10.45" cy="23.55" r="1.65" fill="#fff" />
    </svg>
  )
}
