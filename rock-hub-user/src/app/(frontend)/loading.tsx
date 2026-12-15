import Image from 'next/image'

export default function FrontendLoading() {
  return (
    <div className="brand-loading" role="status" aria-live="polite" aria-label="Loading Rock Hub Technology">
      <div className="brand-loading-mark">
        <Image src="/images/rock-hub-logo.jpg" alt="" width={1200} height={800} priority unoptimized className="brand-loading-logo" />
        <span className="brand-loading-ring" aria-hidden="true" />
      </div>
      <span className="brand-loading-track" aria-hidden="true"><span /></span>
    </div>
  )
}
