const paths = {
  menu: 'M3 5h18M3 12h18M3 19h18',
  chevron: 'm6 9 6 6 6-6',
  retry: 'M3 4v6h6M3 10a9 9 0 1 1 1.5 7',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  bell: 'M5 17h14l-1.5-3V9a5.5 5.5 0 0 0-11 0v5L5 17Zm5 3q2 2 4 0M12 2v1',
  star: 'm12 2 3 6.5 7 .8-5 5 1.3 7-6.3-3.6-6.3 3.6 1.3-7-5-5 7-.8z',
  plane: 'M2 11 22 2l-7 20-4-8-9-3Zm9 3L22 2',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  home: 'M3 10 12 3l9 7v11H3zM9 21v-8h6v8',
  book: 'M2 4q5-1 10 2 5-3 10-2v15q-5-1-10 2-5-3-10-2ZM12 6v15',
  heart: 'M12 21 4 13C-2 6 7-1 12 6c5-7 14 0 8 7z',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-7 8-7t8 7',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3q-1 1-1 2m0 3h.01',
  eye: 'M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  eyeOff: 'm3 3 18 18M9 5.5A10 10 0 0 1 12 5q6 0 10 7a19 19 0 0 1-3 4M6 7a18 18 0 0 0-4 5q4 7 10 7a10 10 0 0 0 4-.8M10 10a3 3 0 0 0 4 4',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  exit: 'M10 4H4v16h6m5-13 5 5-5 5m-7-5h12',
  play: 'M7 4l14 8-14 8z',
  check: 'm5 12 4 4L19 6',
  pause: 'M9 5v14m6-14v14',
  close: 'm6 6 12 12M18 6 6 18',
  back: 'M12 5 5 12l7 7M5 12h15',
  people: 'M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M1 21q0-7 7-7t7 7M16 4a4 4 0 0 1 0 8m2 2q5 0 5 7',
  settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-7 2v4',
  music: 'M9 18V5l12-2v13M9 9l12-2M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  musicOff: 'M3 3l18 18M9 18v-8m0-5 12-2v12M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M15 14a3 3 0 1 0 4 4',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink: 'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5',
  controller: 'M6 5h12q3 0 4 11 0 5-4 2l-2-2H8l-2 2q-4 3-4-2Q3 5 6 5zM6 11h4m-2-2v4m7-2h.1M18 9h.1',
  shield: 'm12 3 8 3v6c0 5-3 8-8 10-5-2-8-5-8-10V6ZM8 12l3 3 5-6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  chat: 'M3 4h18v13H9l-6 4ZM7 9h10M7 13h6',
  alert: 'm12 3 10 18H2ZM12 9v5m0 3h.01',
  file: 'M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8M8 16h8',
  edit: 'm4 16 12-12 4 4L8 20H4Zm10-10 4 4',
  info: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 11v6m0-10v.2',
}
export type IconName = keyof typeof paths
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="inline-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
