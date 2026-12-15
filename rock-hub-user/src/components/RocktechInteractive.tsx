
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

    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    window.addEventListener('scroll', scroll, { passive: true })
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
      className={`sticky top-0 z-50 border-b border-forest/10 bg-ivory/95 backdrop-blur-xl transition-all duration-300 ${
        scrolled
          ? 'shadow-[0_8px_35px_#102d2512]'
          : ''
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between gap-5 px-5 sm:px-7 lg:h-[88px] lg:px-10">
        <Brand />

        <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
          {links.map(([label, id]) => (
            <div key={id} className="group relative">
              <a
                href={`#${id}`}
                className={`relative flex items-center gap-1 py-8 text-[11px] font-semibold tracking-wide transition-colors hover:text-gold ${
                  id === 'home' ? 'text-forest' : 'text-charcoal/65'
                }`}
              >
                {label}
                {id === 'services' && (
                  <Icon name="chevron" className="ml-1 h-3 w-3 transition-transform group-hover:rotate-180" />
                )}
                <span
                  className={`absolute bottom-5 left-0 h-[2px] bg-gold transition-all duration-300 group-hover:w-full ${
                    id === 'home' ? 'w-5' : 'w-0'
                  }`}
                />
              </a>

              {id === 'services' && (
                <div className="invisible absolute left-[-24px] top-full w-80 translate-y-3 border-t-2 border-gold bg-ivory p-4 opacity-0 shadow-[0_20px_50px_#102d2520] transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <p className="px-3 pb-3 pt-2 text-[9px] font-bold tracking-[2px] text-[#92743e]">
                    PURPOSEFUL TECHNOLOGY
                  </p>

                  {services.slice(0, 6).map((service) => (
                    <a
                      key={service.title}
                      href="#services"
                      className="flex items-center gap-4 border-b border-forest/5 px-3 py-3 text-[11px] text-forest transition-all hover:bg-forest/[.04] hover:pl-5"
                    >
                      <span className="flex h-8 w-8 items-center justify-center bg-forest/5">
                        <Icon name={service.icon} className="h-4 w-4 text-[#92743e]" />
                      </span>
                      {service.title}
                    </a>
                  ))}

                  <a
                    href="#services"
                    className="mt-3 flex items-center justify-between px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-forest"
                  >
                    Explore all capabilities
                    <Icon name="arrow" className="h-4 w-4 text-gold" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href="#contact"
            className="hidden min-h-11 items-center gap-5 bg-forest px-6 py-3 text-[11px] font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald hover:shadow-lg sm:inline-flex"
          >
            Contact Us
            <Icon name="diagonal" className="h-3.5 w-3.5 text-gold" />
          </a>

          <button
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
            className="p-2 text-forest transition-colors hover:text-gold xl:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-forest/10 bg-ivory px-6 pb-7 shadow-xl xl:hidden"
        >
          {links.map(([label, id], index) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-forest/10 py-4 text-sm text-forest transition-colors hover:pl-2 hover:text-gold"
            >
              <span className="flex items-center gap-3">
                <span className="text-[9px] text-gold">0{index + 1}</span>
                {label}
              </span>
              <Icon name="diagonal" className="h-4 w-4" />
            </a>
          ))}

          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className={`${buttonClass} mt-6 w-full justify-between`}
          >
            Contact Us
            <Icon name="arrow" />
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
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className={className}
      >
        {buttonLabel}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto border border-gold/20 bg-ivory p-7 text-charcoal shadow-[0_30px_100px_#0005] backdrop:bg-forest/75 backdrop:backdrop-blur-md sm:p-10 md:p-12"
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as HTMLElement).closest('a[href^="#"]')
          ) {
            dialog.current?.close()
          }
        }}
      >
        <div className="mb-8 flex items-start justify-between border-b border-forest/10 pb-6">
          <div>
            {label && (
              <p className="mb-4 text-[9px] font-bold uppercase tracking-[2.5px] text-[#8c6e35]">
                {label}
              </p>
            )}
            <h2
              id={titleId}
              className="max-w-lg pr-4 text-3xl font-medium leading-tight tracking-[-1px] text-forest sm:text-4xl"
            >
              {title}
            </h2>
          </div>

          <button
            aria-label="Close dialog"
            onClick={() => dialog.current?.close()}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-forest/10 text-forest transition-all hover:border-gold hover:bg-forest hover:text-gold"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="space-y-5 text-sm leading-8 text-charcoal/70">
          {children}
        </div>

        <div className="mt-10 border-t border-forest/10 pt-5 text-[9px] font-semibold uppercase tracking-[2px] text-[#987522]">
          ROCK HUB TECHNOLOGY · BEYOND EVERY DIMENSION
        </div>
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
            className="group relative flex min-h-[290px] flex-col overflow-hidden border-b border-r border-forest/12 bg-white px-7 py-8 transition-all duration-500 hover:-translate-y-1 hover:bg-ivory hover:shadow-[0_18px_40px_#102d2510] lg:px-8"
          >
            <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-gold/10 transition-all duration-500 group-hover:scale-125 group-hover:border-gold/30" />

            <div className="relative mb-8 flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center bg-forest/[.05] transition-all duration-300 group-hover:bg-forest group-hover:text-gold">
                <Icon
                  name={service.icon}
                  className="h-7 w-7 text-emerald transition-colors group-hover:text-gold"
                />
              </div>
              <span className="text-[10px] font-medium tracking-widest text-forest/30">
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>

            <h3 className="relative mb-3 text-xl font-medium tracking-[-.5px] text-forest transition-colors group-hover:text-[#987522]">
              {service.title}
            </h3>

            <p className="relative mb-7 max-w-xs text-[12px] leading-[1.9] text-charcoal/60">
              {service.description}
            </p>

            <DetailModal
              title={service.title}
              label="OUR CAPABILITIES"
              className="relative mt-auto flex w-fit items-center gap-4 border-b border-transparent pb-1 text-[11px] font-bold text-forest transition-all group-hover:gap-6 group-hover:border-gold"
              buttonLabel={
                <>
                  Explore service
                  <Icon name="diagonal" className="h-4 w-4 text-[#9f7d3f]" />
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
                Discuss your project
                <Icon name="arrow" />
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
          className="flex items-center gap-3 border-b border-forest pb-2 text-[11px] font-bold uppercase tracking-wider text-forest transition-colors hover:border-gold hover:text-[#987522]"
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
            className={`group flex items-center gap-4 border-b border-white/10 py-[19px] text-left text-[13px] transition-all duration-300 ${
              active === i
                ? 'bg-white/[.04] pl-4 text-gold'
                : 'text-white/55 hover:pl-3 hover:text-white'
            }`}
          >
            <span className={`flex h-9 w-9 items-center justify-center transition-colors ${
              active === i ? 'bg-gold/10' : 'bg-white/[.04] group-hover:bg-white/10'
            }`}>
              <Icon name={item.icon} className="h-[19px] w-[19px]" />
            </span>

            {item.title}

            <Icon
              name="diagonal"
              className={`ml-auto h-4 w-4 text-gold transition-all ${
                active === i ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
              }`}
            />
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`industry-panel-${active}`}
        aria-labelledby={`industry-tab-${active}`}
        tabIndex={0}
        className="relative min-h-[420px] overflow-hidden px-2 pb-10 pt-12 sm:px-7 lg:px-14 lg:py-14"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full border border-white/[.06]" />
        <div className="pointer-events-none absolute -right-2 top-0 h-52 w-52 rounded-full border border-white/[.06]" />

        <span className="absolute right-4 top-8 text-[130px] font-light leading-none text-white/[.035] sm:text-[150px]">
          0{active + 1}
        </span>

        <Icon name={industry.icon} className="relative mb-8 h-14 w-14 text-gold" />

        <h3 className="relative max-w-sm text-[32px] font-normal leading-[1.25] tracking-[-1px] sm:text-4xl">
          {industry.headline}
        </h3>

        <p className="relative mb-8 mt-5 max-w-md text-[13px] leading-8 text-white/55">
          {industry.description}
        </p>

        <ul className="relative mb-9 space-y-4">
          {industry.features.map((f) => (
            <li key={f} className="flex items-center gap-3 text-xs text-white/75">
              <span className="flex h-5 w-5 items-center justify-center border border-gold/30 text-gold">
                <Icon name="check" className="h-3 w-3" />
              </span>
              {f}
            </li>
          ))}
        </ul>

        <a
          href="#contact"
          className="relative inline-flex items-center gap-5 border-b border-gold/40 pb-2 text-xs font-semibold text-gold transition-all hover:gap-7 hover:border-gold"
        >
          Explore what we can build
          <Icon name="arrow" className="h-4 w-4" />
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
    'mt-2 block w-full rounded-none border border-forest/15 bg-white px-4 py-4 text-[13px] text-forest outline-none transition-all placeholder:text-charcoal/35 hover:border-forest/30 focus:border-emerald focus:ring-2 focus:ring-emerald/10'

  const error = (name: string) =>
    state.errors?.[name] ? (
      <span id={`error-${name}`} className="mt-2 block text-xs text-red-700">
        {state.errors[name]}
      </span>
    ) : null

  if (state.success) {
    return (
      <div
        role="status"
        className="flex min-h-[480px] flex-col items-start justify-center border border-forest/15 bg-white p-9 sm:p-12"
      >
        <span className="mb-7 flex h-16 w-16 items-center justify-center bg-forest text-gold">
          <Icon name="check" className="h-7 w-7" />
        </span>

        <p className="mb-4 text-[9px] font-bold uppercase tracking-[2.5px] text-[#987522]">
          Inquiry received
        </p>

        <h3 className="mb-4 max-w-md text-3xl tracking-[-1px] text-forest sm:text-4xl">
          A meaningful conversation starts here.
        </h3>

        <p className="max-w-lg text-sm leading-8 text-charcoal/65">
          {state.message}
        </p>

        <p className="mt-6 border-t border-forest/10 pt-5 text-[10px] text-charcoal/45">
          Your submission is stored securely for our team to review.
        </p>
      </div>
    )
  }

  return (
    <form
      action={action}
      className="space-y-6"
      aria-label="Business inquiry"
      aria-busy={pending}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-[11px] font-semibold text-forest" htmlFor="inquiry-name">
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

        <label className="text-[11px] font-semibold text-forest" htmlFor="inquiry-email">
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

      <label className="block text-[11px] font-semibold text-forest" htmlFor="inquiry-organization">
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

      <label className="block text-[11px] font-semibold text-forest" htmlFor="inquiry-service">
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

      <label className="block text-[11px] font-semibold text-forest" htmlFor="inquiry-message">
        Tell us about your project <span className="text-[#9f7d3f]">*</span>
        <textarea
          id="inquiry-message"
          name="message"
          required
          minLength={30}
          maxLength={5000}
          rows={5}
          placeholder="Your goals, challenges, and what you have in mind..."
          aria-invalid={!!state.errors?.message}
          aria-describedby={state.errors?.message ? 'message-help error-message' : 'message-help'}
          className={`${inputClass} resize-y`}
        />

        <span id="message-help" className="mt-2 block text-[10px] font-normal text-charcoal/40">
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
        <label className="flex items-start gap-3 text-[10px] leading-6 text-charcoal/55">
          <input
            name="consent"
            type="checkbox"
            required
            className="mt-1 h-4 w-4 accent-forest"
            aria-describedby={state.errors?.consent ? 'error-consent' : undefined}
          />
          I agree that ROCKTECH may store my inquiry and contact me about this project.
        </label>

        {error('consent')}
      </div>

      {state.message && (
        <p
          role="alert"
          className="border-l-2 border-red-600 bg-red-50 p-4 text-xs leading-6 text-red-800"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className={`${buttonClass} w-full justify-between py-4 disabled:cursor-wait disabled:opacity-60`}
      >
        {pending ? 'Sending your inquiry…' : 'Start a Project'}
        <Icon
          name={pending ? 'cloud' : 'diagonal'}
          className={`h-4 w-4 ${pending ? 'animate-pulse' : ''}`}
        />
      </button>

      <p className="text-center text-[9px] uppercase tracking-[1.5px] text-charcoal/35">
        Rock Hub Technology · Beyond Every Dimension
      </p>
    </form>
  )
}

export function WorkspaceImage() {
  return (
    <div className="group relative min-h-[350px] overflow-hidden bg-forest lg:min-h-[470px]">
      <Image
        src="/images/workspace.png"
        alt="Illustrative modern technology workspace with a collaborative meeting area and warm natural light"
        fill
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover transition-transform duration-1000 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/10 to-transparent" />
      <div className="absolute inset-0 border border-white/10" />

      <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between border border-white/20 bg-forest/85 px-5 py-5 backdrop-blur-md sm:bottom-7 sm:left-7 sm:right-7">
        <p className="text-sm leading-7 text-white">
          Built on ideas.
          <br />
          <span className="font-serif italic text-gold">
            Driven by purpose.
          </span>
        </p>

        <span className="flex h-12 w-12 items-center justify-center border border-gold/30">
          <Icon name="spark" className="h-6 w-6 text-gold" />
        </span>
      </div>

      <span className="absolute right-4 top-4 border border-white/20 bg-forest/70 px-3 py-2 text-[8px] font-semibold tracking-[2px] text-white/80 backdrop-blur-sm">
        ILLUSTRATIVE WORKSPACE
      </span>
    </div>
  )
}
