const icons = {
  book: <path d="M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15" />,
  heart: (
    <path d="M20.8 8.8c0 4.8-8.8 10-8.8 10s-8.8-5.2-8.8-10a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.4 9a2.6 2.6 0 1 1 4 2.2c-1.2.8-1.4 1.3-1.4 2.8m0 3h.01" />
    </>
  ),
  shield: <path d="m12 3 8 3v6c0 5-3 8-8 10-5-2-8-5-8-10V6ZM8 12l3 3 5-6" />,
  play: <path d="m8 5 12 7-12 7Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  chat: <path d="M3 4h18v13H9l-6 4ZM7 9h10M7 13h6" />,
  check: <path d="m5 12 4 4L19 6" />,
  alert: <path d="m12 3 10 18H2ZM12 9v5m0 3h.01" />,
  file: <path d="M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8M8 16h8" />,
  edit: <path d="m4 16 12-12 4 4L8 20H4Zm10-10 4 4" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  back: <path d="m12 5-7 7 7 7M5 12h15" />,
}
export type IconName = keyof typeof icons
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="inline-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}
