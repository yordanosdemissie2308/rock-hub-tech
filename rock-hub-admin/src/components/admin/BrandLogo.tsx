import logo from '../../assets/rock-hub-logo.jpg'

export function BrandLogo({ className = '' }: { className?: string }) {
  return <img src={logo} alt="Rock Hub Technology" className={`brand-logo ${className}`} />
}
