'use client'

import { useEffect } from 'react'

export function RevealSections() {
  useEffect(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window) ||
      !('animate' in Element.prototype)
    ) return
    const sections = document.querySelectorAll<HTMLElement>('main section:not(.hero-section)')
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.animate(
            [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 550, easing: 'ease-out' },
          )
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: 0.08 })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  return null
}
