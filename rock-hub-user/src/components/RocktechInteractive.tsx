'use client'

import { useState, useEffect, useRef, useActionState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Icon, Brand } from './Icon'
import { industries, services } from '@/lib/rocktech-content'
import { submitInquiry, type InquiryState } from '@/app/(frontend)/actions'
import { buttonClass } from '@/lib/rocktech-ui'

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 20)
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  const links = [
    ['Home', 'home'],
    ['About Us', 'about'],
    ['Services', 'services'],
    ['Industries', 'industries'],
    ['Portfolio', 'portfolio'],
    ['Partners', 'partners'],
    ['Insights', 'insights'],
  ]
  return (
    <header
      className={`sticky top-0 z-40 border-b border-forest/10 bg-ivory/95 backdrop-blur-xl transition-shadow ${scrolled ? 'shadow-[0_4px_24px_#102d2510]' : ''}`}
    >
      <div className="mx-auto flex h-[88px] max-w-[1320px] items-center justify-between gap-5 px-6 lg:px-10">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-7 xl:flex">
          {links.map(([label, id]) => (
            <div key={id} className="group relative">
              <a
                href={`#${id}`}
                className={`relative block py-8 text-[11px] font-medium transition-colors hover:text-gold ${id === 'home' ? 'text-forest' : 'text-charcoal/70'}`}
              >
                {label}
                {id === 'services' && <Icon name="chevron" className="ml-1 inline h-3 w-3" />}
                <span
                  className={`absolute bottom-5 left-0 h-px bg-gold transition-all group-hover:w-full ${id === 'home' ? 'w-4' : 'w-0'}`}
                />
              </a>
              {id === 'services' && (
                <div className="invisible absolute left-[-24px] top-full w-72 translate-y-2 border-t-2 border-gold bg-ivory p-3 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <p className="px-3 pb-3 pt-2 text-[8px] font-semibold tracking-[2px] text-[#92743e]">
                    PURPOSEFUL TECHNOLOGY
                  </p>
                  {services.slice(0, 6).map((service) => (
                    <a
                      key={service.title}
                      href="#services"
                      className="flex items-center gap-3 px-3 py-3 text-[11px] text-forest transition-colors hover:bg-forest/5 focus:bg-forest/5"
                    >
                      <Icon name={service.icon} className="h-4 w-4 text-[#92743e]" />
                      {service.title}
                    </a>
                  ))}
                  <a
                    href="#services"
                    className="mt-2 flex items-center justify-between border-t border-forest/10 px-3 py-3 text-[10px] font-semibold text-forest"
                  >
                    Explore all capabilities
                    <Icon name="arrow" className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <a
            href="#contact"
            className="hidden min-h-10 items-center gap-5 bg-forest px-5 py-3 text-[11px] font-medium text-white transition-colors hover:bg-emerald sm:inline-flex"
          >
            Contact Us <Icon name="diagonal" className="h-3.5 w-3.5 text-gold" />
          </a>
          <button
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
            className="p-2 text-forest xl:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-forest/10 bg-ivory px-6 pb-6 xl:hidden"
        >
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-forest/10 py-3.5 text-sm text-forest"
            >
              {label}
              <Icon name="diagonal" className="h-4 w-4" />
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className={`${buttonClass} mt-5 w-full`}
          >
            Contact Us <Icon name="arrow" />
          </a>
        </nav>
      )}
    </header>
  )
}

export function DetailModal({
  title,
  label,
  children,
  className = '',
  buttonLabel,
}: {
  title: string
  label?: string
  children: ReactNode
  className?: string
  buttonLabel: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = title.toLowerCase().replace(/[^a-z0-9]/g, '-')
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        {buttonLabel}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto bg-ivory p-7 text-charcoal shadow-2xl backdrop:bg-forest/70 backdrop:backdrop-blur-sm md:p-12"
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest('a[href^="#"]'))
            dialog.current?.close()
        }}
      >
        <button
          aria-label="Close dialog"
          onClick={() => dialog.current?.close()}
          className="absolute right-4 top-4 p-2 text-forest transition-colors hover:bg-forest/10"
        >
          <Icon name="close" />
        </button>
        {label && (
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[2px] text-[#8c6e35]">
            {label}
          </p>
        )}
        <h2
          id={titleId}
          className="mb-6 pr-5 text-3xl font-medium leading-tight tracking-[-1px] text-forest"
        >
          {title}
        </h2>
        <div className="space-y-5 text-sm leading-7 text-charcoal/70">{children}</div>
      </dialog>
    </>
  )
}

export function ServiceGrid() {
  const [all, setAll] = useState(false)
  return (
    <>
      <div className="grid grid-cols-1 border-l border-t border-forest/12 md:grid-cols-2 lg:grid-cols-3">
        {services.slice(0, all ? 10 : 6).map((service, i) => (
          <article
            key={service.title}
            className="group relative flex min-h-[272px] flex-col border-b border-r border-forest/12 bg-white px-7 py-8 transition-colors hover:bg-ivory lg:px-8"
          >
            <div className="mb-7 flex items-center justify-between">
              <Icon name={service.icon} className="h-8 w-8 text-emerald" />
              <span className="text-[10px] text-forest/30">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <h3 className="mb-3 text-[19px] font-medium tracking-[-.4px] text-forest">
              {service.title}
            </h3>
            <p className="mb-6 max-w-xs text-[12px] leading-[1.8] text-charcoal/60">
              {service.description}
            </p>
            <DetailModal
              title={service.title}
              label="OUR CAPABILITIES"
              className="mt-auto flex w-fit items-center gap-4 text-[11px] font-semibold text-forest transition-all group-hover:gap-6"
              buttonLabel={
                <>
                  Explore service <Icon name="diagonal" className="h-4 w-4 text-[#9f7d3f]" />
                </>
              }
            >
              <p>{service.description}</p>
              <h3 className="font-semibold text-forest">{service.short}</h3>
              <ul className="space-y-3">
                {service.details.map((d) => (
                  <li key={d} className="flex gap-3">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-emerald" />
                    {d}
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                onClick={(e) => e.currentTarget.closest('dialog')?.close()}
                className={`${buttonClass} mt-4`}
              >
                Discuss your project <Icon name="arrow" />
              </a>
            </DetailModal>
          </article>
        ))}
      </div>
      <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[12px] text-charcoal/50">
          From first idea to long-term evolution. One technology partner.
        </p>
        <button
          onClick={() => setAll(!all)}
          aria-expanded={all}
          className="flex items-center gap-3 border-b border-forest pb-1.5 text-[12px] font-semibold text-forest"
        >
          {all ? 'Show core services' : 'View all 10 services'}
          <Icon name={all ? 'close' : 'arrow'} className="h-4 w-4" />
        </button>
      </div>
    </>
  )
}

export function IndustryExplorer() {
  const [active, setActive] = useState(0)
  const industry = industries[active]
  return (
    <div className="mt-12 grid gap-0 border-t border-white/15 lg:grid-cols-[.9fr_1.1fr]">
      <div
        role="tablist"
        aria-label="Industries"
        aria-orientation="vertical"
        className="grid content-start grid-cols-1 py-5 sm:grid-cols-2 lg:grid-cols-1 lg:border-r lg:border-white/15 lg:py-7 lg:pr-14"
      >
        {industries.map((item, i) => (
          <button
            key={item.title}
            id={`industry-tab-${i}`}
            role="tab"
            aria-selected={active === i}
            aria-controls={`industry-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
                e.preventDefault()
                const next =
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? industries.length - 1
                      : (i + (e.key === 'ArrowDown' ? 1 : -1) + industries.length) %
                        industries.length
                setActive(next)
                document.getElementById(`industry-tab-${next}`)?.focus()
              }
            }}
            className={`flex items-center gap-4 border-b border-white/10 py-[17px] text-left text-[13px] transition-colors ${active === i ? 'text-gold' : 'text-white/55 hover:text-white'}`}
          >
            <Icon name={item.icon} className="h-[19px] w-[19px]" />
            {item.title}
            <Icon
              name="diagonal"
              className={`ml-auto h-4 w-4 ${active === i ? 'opacity-100' : 'opacity-0'}`}
            />
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`industry-panel-${active}`}
        aria-labelledby={`industry-tab-${active}`}
        tabIndex={0}
        className="relative overflow-hidden px-2 pb-10 pt-12 sm:px-7 lg:px-14"
      >
        <Icon name={industry.icon} className="mb-8 h-16 w-16 text-gold" />
        <span className="absolute right-4 top-8 text-[150px] font-light leading-none text-white/[.035]">
          0{active + 1}
        </span>
        <h3 className="relative max-w-sm text-[32px] font-normal leading-[1.25] tracking-[-1px]">
          {industry.headline}
        </h3>
        <p className="mb-8 mt-5 max-w-md text-[13px] leading-7 text-white/55">
          {industry.description}
        </p>
        <ul className="mb-9 space-y-3">
          {industry.features.map((f) => (
            <li key={f} className="flex items-center gap-3 text-xs text-white/75">
              <span className="h-1 w-1 bg-gold" />
              {f}
            </li>
          ))}
        </ul>
        <a href="#contact" className="inline-flex items-center gap-5 text-xs text-gold">
          Explore what we can build <Icon name="arrow" className="h-4 w-4" />
        </a>
      </div>
    </div>
  )
}

const initialState: InquiryState = { success: false, message: '' }

export function ContactForm() {
  const [state, action, pending] = useActionState(
    async (previous: InquiryState, data: FormData): Promise<InquiryState> => {
      try {
        return await submitInquiry(previous, data)
      } catch {
        return {
          success: false,
          message:
            'The connection was interrupted. Your inquiry has not been confirmed as received. Please check your connection and try again.',
        }
      }
    },
    initialState,
  )
  const router = useRouter()
  useEffect(() => {
    if (state.success) router.refresh()
  }, [state.success, router])
  const inputClass =
    'mt-2 block w-full rounded-none border border-forest/15 bg-white px-4 py-3.5 text-[13px] text-forest outline-none transition-colors placeholder:text-charcoal/35 focus:border-emerald focus:ring-1 focus:ring-emerald'
  const error = (name: string) =>
    state.errors?.[name] ? (
      <span id={`error-${name}`} className="mt-1.5 block text-xs text-red-700">
        {state.errors[name]}
      </span>
    ) : null
  if (state.success)
    return (
      <div
        role="status"
        className="flex min-h-[480px] flex-col items-start justify-center border border-forest/15 bg-white p-9"
      >
        <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-forest text-gold">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <h3 className="mb-4 text-3xl tracking-[-1px] text-forest">
          A meaningful conversation starts here.
        </h3>
        <p className="text-sm leading-7 text-charcoal/65">{state.message}</p>
        <p className="mt-5 text-xs text-charcoal/45">
          Your submission is stored securely for our team to review.
        </p>
      </div>
    )
  return (
    <form action={action} className="space-y-5" aria-label="Business inquiry" aria-busy={pending}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-[11px] font-medium text-forest" htmlFor="inquiry-name">
          Full name <span className="text-[#9f7d3f]">*</span>
          <input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            placeholder="Your full name"
            aria-invalid={!!state.errors?.name}
            aria-describedby={state.errors?.name ? 'error-name' : undefined}
            className={inputClass}
          />
          {error('name')}
        </label>
        <label className="text-[11px] font-medium text-forest" htmlFor="inquiry-email">
          Business email <span className="text-[#9f7d3f]">*</span>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@company.com"
            aria-invalid={!!state.errors?.email}
            aria-describedby={state.errors?.email ? 'error-email' : undefined}
            className={inputClass}
          />
          {error('email')}
        </label>
      </div>
      <label className="block text-[11px] font-medium text-forest" htmlFor="inquiry-organization">
        Organization <span className="text-[#9f7d3f]">*</span>
        <input
          id="inquiry-organization"
          name="organization"
          autoComplete="organization"
          required
          minLength={2}
          maxLength={150}
          placeholder="Company or organization name"
          aria-invalid={!!state.errors?.organization}
          aria-describedby={state.errors?.organization ? 'error-organization' : undefined}
          className={inputClass}
        />
        {error('organization')}
      </label>
      <label className="block text-[11px] font-medium text-forest" htmlFor="inquiry-service">
        How can we help? <span className="text-[#9f7d3f]">*</span>
        <select
          id="inquiry-service"
          name="service"
          defaultValue=""
          required
          aria-invalid={!!state.errors?.service}
          aria-describedby={state.errors?.service ? 'error-service' : undefined}
          className={inputClass}
        >
          <option value="" disabled>
            Select a service or inquiry type
          </option>
          {services.map((s) => (
            <option key={s.title}>{s.title}</option>
          ))}
          <option>Partnership Inquiry</option>
          <option>Other / Not sure yet</option>
        </select>
        {error('service')}
      </label>
      <label className="block text-[11px] font-medium text-forest" htmlFor="inquiry-message">
        Tell us about your project <span className="text-[#9f7d3f]">*</span>
        <textarea
          id="inquiry-message"
          name="message"
          required
          minLength={30}
          maxLength={5000}
          rows={4}
          placeholder="Your goals, challenges, and what you have in mind..."
          aria-invalid={!!state.errors?.message}
          aria-describedby={state.errors?.message ? 'message-help error-message' : 'message-help'}
          className={`${inputClass} resize-y`}
        />
        <span id="message-help" className="mt-1.5 block text-[10px] font-normal text-charcoal/40">
          30–5,000 characters. Please do not include passwords or sensitive information.
        </span>
        {error('message')}
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Leave empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className="flex items-start gap-2.5 text-[10px] leading-5 text-charcoal/55">
          <input
            name="consent"
            type="checkbox"
            required
            className="mt-1 accent-forest"
            aria-describedby={state.errors?.consent ? 'error-consent' : undefined}
          />
          I agree that ROCKTECH may store my inquiry and contact me about this project.
        </label>
        {error('consent')}
      </div>
      {state.message && (
        <p
          role="alert"
          className="border-l-2 border-red-600 bg-red-50 p-3 text-xs leading-6 text-red-800"
        >
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`${buttonClass} w-full justify-between disabled:cursor-wait disabled:opacity-60`}
      >
        {pending ? 'Sending your inquiry…' : 'Start a Project'}
        <Icon
          name={pending ? 'cloud' : 'diagonal'}
          className={`h-4 w-4 ${pending ? 'animate-pulse' : ''}`}
        />
      </button>
    </form>
  )
}

export function WorkspaceImage() {
  return (
    <div className="relative min-h-[350px] overflow-hidden lg:min-h-[470px]">
      <Image
        src="/images/workspace.png"
        alt="Illustrative modern technology workspace with a collaborative meeting area and warm natural light"
        fill
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-forest/10" />
      <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between border border-white/25 bg-forest/85 px-5 py-4 backdrop-blur-sm">
        <p className="text-xs text-white">
          Built on ideas.
          <br />
          <span className="text-gold">Driven by purpose.</span>
        </p>
        <Icon name="spark" className="h-7 w-7 text-gold" />
      </div>
      <span className="absolute right-3 top-3 bg-forest/70 px-2 py-1 text-[8px] tracking-widest text-white/80">
        ILLUSTRATIVE WORKSPACE
      </span>
    </div>
  )
}
