import type { SVGProps } from 'react'

const paths: Record<string, React.ReactNode> = {
  arrow: (
    <>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </>
  ),
  diagonal: (
    <>
      <path d="M6 18 18 6M6 6h12v12" />
    </>
  ),
  chevron: <path d="m8 10 4 4 4-4" />,
  code: (
    <>
      <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18M5 6h14M5 18h14" />
    </>
  ),
  mobile: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="2" />
      <path d="M10 18h4" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5" />
    </>
  ),
  ai: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 1v5m6-5v5M9 18v5m6-5v5M1 9h5m-5 6h5m12-6h5m-5 6h5M10 10h4v4h-4z" />
    </>
  ),
  pen: (
    <>
      <path d="m16 3 5 5L9 20l-6 1 1-6L16 3Zm-3 3 5 5M4 15l5 5" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1-1 9M12 11v11m-4-7 4-4 4 4" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" />
    </>
  ),
  strategy: (
    <>
      <path d="M3 20h18M6 16V9h4v7m4 0V4h4v12M4 5l5-3" />
    </>
  ),
  support: (
    <>
      <path d="M4 14v-3a8 8 0 0 1 16 0v3M4 11H2v7h4v-7H4Zm16 0h2v7h-4v-7h2ZM20 18c0 3-3 4-7 4" />
    </>
  ),
  shield: (
    <>
      <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  bank: (
    <>
      <path d="m2 8 10-6 10 6H2Zm0 13h20M5 11v7m7-7v7m7-7v7" />
    </>
  ),
  education: (
    <>
      <path d="m2 8 10-5 10 5-10 5L2 8Zm4 2v7c3 3 9 3 12 0v-7M22 8v9" />
    </>
  ),
  health: (
    <>
      <path d="M20 13 12 21 4 13C-3 5 7-1 12 6c5-7 15-1 8 7Z" />
      <path d="M8 11h8m-4-4v8" />
    </>
  ),
  shop: (
    <>
      <path d="M3 7h18l-2 14H5L3 7Zm5 0V5a4 4 0 0 1 8 0v2" />
    </>
  ),
  heart: <path d="M20 13 12 21 4 13C-3 5 7-1 12 6c5-7 15-1 8 7Z" />,
  truck: (
    <>
      <path d="M1 4h13v13H1V4Zm13 5h5l4 4v4h-9V9Z" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="18" r="3" />
    </>
  ),
  building: (
    <>
      <path d="M4 22V3h12v19m0-13h5v13M1 22h22M8 7h4M8 11h4M8 15h4m-3 7v-3h2v3" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="1" />
      <path d="m2 5 10 8L22 5" />
    </>
  ),
  phone: <path d="M5 2 2 5c0 9 8 17 17 17l3-3-5-5-3 3c-3-1-6-4-7-7l3-3-5-5Z" />,
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m5 5 14 14M5 19 19 5" />,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  spark: (
    <>
      <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" />
    </>
  ),
  handshake: (
    <>
      <path d="m2 7 4-3 6 3 6-3 4 3-3 10-5 4-9-5-3-9Zm10 0-5 5 3 2 4-3 5 6M5 16l5 4" />
    </>
  ),
  git: (
    <>
      <circle cx="6" cy="5" r="3" />
      <circle cx="18" cy="7" r="3" />
      <circle cx="6" cy="19" r="3" />
      <path d="M6 8v8m12-6c0 6-12 0-12 6" />
    </>
  ),
  react: (
    <>
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="11" ry="4" />
      <ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
}

export function Icon({
  name,
  className = 'h-5 w-5',
  ...props
}: SVGProps<SVGSVGElement> & { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {paths[name] ?? paths.code}
    </svg>
  )
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <a
      href="/#home"
      aria-label="ROCKTECH home"
      className={`inline-flex shrink-0 items-center gap-2.5 ${light ? 'text-white' : 'text-forest'}`}
    >
      <svg width="38" height="43" viewBox="0 0 38 43" fill="none" aria-hidden="true">
        <path d="M4 11 19 2l15 9v20l-8 5V16l-7-4-7 4v20l-8-5V11Z" fill="currentColor" />
        <path d="m14 20 20 11-15 9-5-3 12-7-12-7v-3Z" fill="#C5A15B" />
        <path d="m4 11 8 5 7-4 7 4 8-5-15-9L4 11Z" fill="#C5A15B" />
      </svg>
      <span>
        <span className="block text-[25px] font-extrabold leading-none tracking-[-1.2px]">
          ROCK<span className="font-normal">TECH</span>
        </span>
        <span
          className={`mt-1.5 block text-[8px] font-medium tracking-[2.1px] ${light ? 'text-white/55' : 'text-forest/65'}`}
        >
          ROCK HUB TECH SOLUTION
        </span>
      </span>
    </a>
  )
}
