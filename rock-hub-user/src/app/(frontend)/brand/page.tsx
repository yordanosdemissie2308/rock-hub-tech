import type { Metadata } from 'next'
import Image from 'next/image'
import { PageIntro } from '@/components/CompanySite'

export const metadata: Metadata = {
  title: 'Brand Identity',
  description:
    'Explore the Rock Hub Technology logo, official colors, typography, and visual identity principles.',
}

const colors = [
  { name: 'Metallic Gold', hex: '#D4AF37', text: '#111111', description: 'Excellence & distinction' },
  { name: 'Dark Gold', hex: '#996515', text: '#FFFFFF', description: 'Strength & heritage' },
  { name: 'Emerald Green', hex: '#174B3A', text: '#FFFFFF', description: 'Growth & innovation' },
  { name: 'Obsidian Black', hex: '#0E0E0E', text: '#FFFFFF', description: 'Confidence & precision' },
  { name: 'Pure White', hex: '#FFFFFF', text: '#111111', description: 'Clarity & simplicity' },
]

const principles = [
  {
    number: '01',
    title: 'Strength in structure',
    description: 'Geometric forms communicate stability, confidence, and a strong technological foundation.',
  },
  {
    number: '02',
    title: 'Connection through design',
    description: 'Connected elements represent collaboration, shared progress, and meaningful relationships.',
  },
  {
    number: '03',
    title: 'Beyond boundaries',
    description: 'Continuous curves and open forms express limitless possibilities and forward-thinking ideas.',
  },
  {
    number: '04',
    title: 'Technology with purpose',
    description: 'Precise details and subtle circuit-inspired elements reflect innovation built around real needs.',
  },
]

export default function BrandPage() {
  return (
    <main className="overflow-hidden">
      <PageIntro
        kicker="Brand identity"
        title="A visual language grounded in strength and possibility."
        description="More than a logo, our identity represents the ideas, partnerships, and technology shaping what comes next. Every element reflects our commitment to going Beyond Every Dimension."
      />

      {/* Brand overview */}
      <section className="section-wrap">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="eyebrow dark">01 / Core identity</p>
            <h2 className="section-title mt-5">
              Built with purpose.
              <em> Designed to inspire.</em>
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-8 text-black/60">
              Rock Hub Technology brings together a distinctive visual identity
              and a forward-looking mindset. Our gold and emerald mark represents
              ambition, connection, and the possibilities of technology.
            </p>

            <div className="mt-8 inline-flex items-center gap-3 border-l-2 border-[#D4AF37] pl-4">
              <span className="text-sm font-medium uppercase tracking-[0.25em] text-[#987522]">
                Beyond Every Dimension
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-[#f5f4ef] p-8 sm:p-12">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-[#D4AF37]/20" />
            <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-[#D4AF37]/20" />

            <div className="relative flex min-h-[260px] items-center justify-center">
              <Image
                src="/images/rock-hub-logo.jpg"
                alt="Official Rock Hub Technology logo"
                width={1200}
                height={800}
                unoptimized
                priority
                className="h-auto w-full max-w-[440px] object-contain"
              />
            </div>

            <div className="relative mt-6 flex items-center justify-between border-t border-black/10 pt-5">
              <span className="text-[10px] uppercase tracking-[0.25em] text-black/45">
                Official brand mark
              </span>
              <span className="text-xs font-semibold tracking-widest text-[#987522]">
                RHT / 01
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Brand colors */}
      <section className="bg-[#f3f4ef] px-5 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow dark">02 / Official palette</p>
              <h2 className="section-title mt-4">
                Colors with <em>character.</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-black/55">
              A considered palette balancing premium gold, natural emerald,
              and timeless neutrals to create a confident and recognizable presence.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {colors.map((color, index) => (
              <article
                key={color.hex}
                className="group overflow-hidden rounded-xl border border-black/5 bg-white transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div
                  className="relative flex h-48 items-end p-5"
                  style={{ backgroundColor: color.hex, color: color.text }}
                >
                  <span className="text-xs font-medium uppercase tracking-[0.2em] opacity-70">
                    0{index + 1}
                  </span>
                  <span className="absolute right-5 top-5 text-xs opacity-70">
                    RHT
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-black">{color.name}</h3>
                  <code className="mt-2 block text-xs tracking-wider text-[#987522]">
                    {color.hex}
                  </code>
                  <p className="mt-3 text-xs text-black/45">{color.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Typography */}
      <section className="section-wrap">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow dark">03 / Typography</p>
            <h2 className="section-title mt-4">
              Every word has <em>purpose.</em>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-8 text-black/60">
              Our typography combines expressive display headlines with
              clean, readable supporting text. The result is a visual hierarchy
              that feels sophisticated without sacrificing accessibility.
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 p-7 sm:p-10">
            <p className="text-xs uppercase tracking-[0.25em] text-[#987522]">
              Display typography
            </p>
            <h3 className="mt-5 text-5xl leading-[1.1] tracking-tight sm:text-6xl">
              Beyond
              <br />
              <span className="font-serif italic text-[#987522]">Every</span>
              <br />
              Dimension.
            </h3>
            <div className="mt-9 border-t border-black/10 pt-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#987522]">
                Supporting typography
              </p>
              <p className="mt-4 text-lg font-medium tracking-tight">
                Technology that moves ideas forward.
              </p>
              <p className="mt-2 text-sm leading-7 text-black/55">
                Clear, balanced, and highly readable typography for everyday
                communication and digital experiences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Identity principles */}
      <section className="bg-[#101b16] px-5 py-20 text-white lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="eyebrow">04 / Design philosophy</p>
            <h2 className="section-title mt-4 text-white">
              The thinking behind
              <em> the identity.</em>
            </h2>
            <p className="mt-5 text-sm leading-8 text-white/55">
              Every visual decision has a reason. These principles guide how
              the Rock Hub Technology identity is presented across digital
              platforms, communications, and brand experiences.
            </p>
          </div>

          <div className="mt-14 grid gap-0 sm:grid-cols-2">
            {principles.map((principle, index) => (
              <article
                key={principle.number}
                className={`group border-t border-white/15 py-8 transition-colors hover:border-[#D4AF37] sm:px-7 ${
                  index % 2 === 0 ? 'sm:pl-0' : 'sm:border-l sm:border-white/15'
                }`}
              >
                <span className="text-sm tracking-[0.2em] text-[#D4AF37]">
                  {principle.number}
                </span>
                <h3 className="mt-5 text-2xl tracking-tight transition-colors group-hover:text-[#D4AF37]">
                  {principle.title}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-7 text-white/55">
                  {principle.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing statement */}
      <section className="contact-band">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-20 lg:px-10">
          <p className="eyebrow dark">05 / Our signature</p>
          <h2 className="max-w-4xl text-4xl leading-tight tracking-tight sm:text-6xl">
            One identity.
            <span className="font-serif italic text-[#987522]"> Infinite </span>
            possibilities.
          </h2>
          <p className="max-w-xl text-sm leading-8 text-black/60">
            Beyond Every Dimension is more than our motto. It is the mindset
            behind every idea we develop, every partnership we build, and every
            solution we deliver.
          </p>
        </div>
      </section>
    </main>
  )
}