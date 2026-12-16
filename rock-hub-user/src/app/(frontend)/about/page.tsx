
import type { Metadata } from 'next'
import Link from 'next/link'
import { getSiteContent } from '@/lib/site-content'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Discover Rock Hub Technology, our mission, vision, values, leadership, and commitment to advancing digital innovation.',
}

export default async function AboutPage() {
  const { about } = await getSiteContent()

  return (
    <main className="overflow-hidden bg-[#fafbf8] text-[#26332b]">

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#f8f8f0] via-[#edf1e8] to-[#e4eadf] px-5 py-28 sm:py-36 lg:px-10 lg:py-44">
        <div className="absolute -right-40 -top-40 -z-10 h-[600px] w-[600px] rounded-full border border-[#c5a45b]/25" />
        <div className="absolute -right-20 -top-20 -z-10 h-[440px] w-[440px] rounded-full border border-[#789477]/25" />
        <div className="absolute bottom-0 left-0 -z-10 h-96 w-96 rounded-full bg-[#789477]/15 blur-3xl" />
        <div className="absolute right-[20%] top-[25%] -z-10 h-64 w-64 rounded-full bg-[#c5a45b]/10 blur-3xl" />

        <div className="mx-auto max-w-7xl">
          <div className="max-w-5xl">
            <span className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#947638]">
              <span className="h-px w-10 bg-[#b99a58]" />
              {about.intro.kicker}
            </span>

            <h1 className="mt-9 max-w-5xl text-5xl font-medium leading-[1.12] tracking-tight text-[#263b30] sm:text-6xl lg:text-8xl">
              {about.intro.title}
            </h1>

            <div className="mt-10 flex max-w-3xl flex-col gap-8 sm:flex-row sm:items-start">
              <span className="hidden h-20 w-px shrink-0 bg-[#b99a58] sm:block" />
              <p className="max-w-2xl text-base leading-8 text-[#526157] sm:text-lg">
                {about.intro.description}
              </p>
            </div>

            <div className="mt-14 flex items-center gap-4 text-xs uppercase tracking-[0.22em] text-[#947638]">
              <span className="h-px w-12 bg-[#b99a58]" />
              Beyond Every Dimension
            </div>
          </div>
        </div>
      </section>

      {/* COMPANY BACKGROUND */}
      <section className="px-5 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
                {about.background.eyebrow}
              </span>

              <h2 className="mt-6 text-4xl font-medium leading-tight tracking-tight text-[#263b30] sm:text-5xl lg:text-6xl">
                {about.background.title}{' '}
                <em className="font-serif font-normal text-[#a88a4c]">
                  {about.background.accent}
                </em>
              </h2>

              <div className="mt-9 h-px w-24 bg-[#b99a58]" />
            </div>

            <div className="space-y-7">
              {about.background.paragraphs.map((paragraph, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[36px_1fr] gap-4 border-b border-[#315b43]/10 pb-7 last:border-0"
                >
                  <span className="pt-1 text-xs tracking-widest text-[#a88a4c]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="text-base leading-8 text-[#526157] sm:text-lg">
                    {paragraph}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="bg-[#f0f2ec] px-5 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
              Our Purpose
            </span>
            <h2 className="mt-5 text-4xl font-medium tracking-tight text-[#263b30] sm:text-5xl">
              Driven by purpose.
              <br />
              <em className="font-serif font-normal text-[#a88a4c]">
                Defined by impact.
              </em>
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <article className="vision-card group relative overflow-hidden border border-[#c5a66b]/35 bg-gradient-to-br from-[#e4ebdf] to-[#f7f7ef] p-8 shadow-sm transition duration-500 hover:-translate-y-1 hover:border-[#c5a66b]/70 hover:shadow-xl hover:shadow-[#789477]/15 sm:p-12 lg:p-14">
              <span className="absolute -right-8 -top-14 font-serif text-[220px] leading-none text-[#315b43]/[0.07]">
                V
              </span>

              <div className="relative">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
                  {about.vision.label}
                </span>

                <div className="my-10 h-px w-16 bg-[#b99a58]" />

                <p className="max-w-xl text-2xl font-light leading-[1.65] text-[#354b3c] sm:text-3xl">
                  {about.vision.text}
                </p>
              </div>
            </article>

            <article className="group relative overflow-hidden border border-[#315b43]/10 bg-[#fafbf8] p-8 transition duration-500 hover:-translate-y-1 hover:border-[#c5a66b]/60 hover:bg-[#edf1e8] hover:shadow-xl hover:shadow-[#789477]/15 sm:p-12 lg:p-14">
              <span className="absolute -right-8 -top-14 font-serif text-[220px] leading-none text-[#315b43]/[0.045]">
                M
              </span>

              <div className="relative">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
                  {about.mission.label}
                </span>

                <div className="my-10 h-px w-16 bg-[#c5a45b]" />

                <p className="max-w-xl text-xl leading-[1.8] text-[#526157] sm:text-2xl">
                  {about.mission.text}
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="px-5 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
                {about.principles.eyebrow}
              </span>

              <h2 className="mt-5 max-w-2xl text-4xl font-medium tracking-tight text-[#263b30] sm:text-5xl lg:text-6xl">
                {about.principles.title}{' '}
                <em className="font-serif font-normal text-[#a88a4c]">
                  {about.principles.accent}
                </em>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#657168]">
              The values that shape our decisions, define our culture, and
              guide everything we build.
            </p>
          </div>

          <div className="mt-14 grid gap-px border border-[#315b43]/10 bg-[#315b43]/10 sm:grid-cols-2 lg:grid-cols-3">
            {about.principles.items.map((item, index) => (
              <article
                key={`${item.title}-${index}`}
                className="group bg-[#fafbf8] p-8 text-[#26332b] transition duration-300 hover:bg-[#e9eee5] hover:shadow-lg hover:shadow-[#315b43]/10 sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm tracking-widest text-[#a88a4c]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xl text-[#a88a4c] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    ↗
                  </span>
                </div>

                <div className="my-8 h-px w-12 bg-[#c5a45b] transition-all duration-300 group-hover:w-20" />

                <h3 className="text-xl font-medium text-[#263b30] sm:text-2xl">
                  {item.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#526157] transition-colors group-hover:text-[#354b3c]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* APPROACH */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#edf1e8] via-[#f7f7ef] to-[#e4eadf] px-5 py-24 lg:px-10 lg:py-32">
        <div className="absolute -right-32 top-0 h-[500px] w-[500px] rounded-full border border-[#c5a45b]/25" />
        <div className="absolute -right-16 top-16 h-[350px] w-[350px] rounded-full border border-[#789477]/20" />
        <div className="absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-[#789477]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
            {about.approach.eyebrow}
          </span>

          <h2 className="mt-5 max-w-3xl text-4xl font-medium leading-tight tracking-tight text-[#263b30] sm:text-5xl lg:text-6xl">
            {about.approach.title}{' '}
            <em className="font-serif font-normal text-[#a88a4c]">
              {about.approach.accent}
            </em>
          </h2>

          <div className="mt-16 grid gap-10 border-t border-[#315b43]/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {about.approach.steps.map((step, index) => (
              <article
                key={`${step.title}-${index}`}
                className="group rounded-lg border border-transparent p-5 transition duration-300 hover:-translate-y-1 hover:border-[#c5a66b]/35 hover:bg-white/70 hover:shadow-lg hover:shadow-[#315b43]/5"
              >
                <span className="font-serif text-5xl font-light text-[#b99a58] transition-colors group-hover:text-[#947638]">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <div className="my-7 h-px w-full bg-[#315b43]/15 transition-colors group-hover:bg-[#c5a45b]" />

                <h3 className="text-xl font-medium text-[#263b30]">
                  {step.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#657168]">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERSHIP */}
      <section className="px-5 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
              {about.leadership.eyebrow}
            </span>

            <h2 className="mt-5 text-4xl font-medium tracking-tight text-[#263b30] sm:text-5xl lg:text-6xl">
              {about.leadership.title}{' '}
              <em className="font-serif font-normal text-[#a88a4c]">
                {about.leadership.accent}
              </em>
            </h2>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {about.leadership.members.map((person, index) => (
              <article
                key={person.name}
                className="group flex items-center gap-5 rounded-lg border border-[#315b43]/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c5a66b]/60 hover:bg-[#f4f6ef] hover:shadow-xl hover:shadow-[#315b43]/10 sm:p-7"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#c5a66b]/50 bg-[#edf1e8] font-serif text-xl text-[#315b43] transition duration-300 group-hover:border-[#c5a66b] group-hover:bg-[#dce7d8] group-hover:text-[#315b43]">
                  {person.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')}
                </div>

                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#a88a4c]">
                    Leadership · {String(index + 1).padStart(2, '0')}
                  </span>

                  <h3 className="mt-2 text-lg font-semibold text-[#263b30]">
                    {person.name}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-[#657168]">
                    {person.focus}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 lg:px-10 lg:pb-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-xl border border-[#c5a66b]/25 bg-gradient-to-br from-[#edf1e8] via-[#f7f7ef] to-[#e4eadf] px-8 py-16 shadow-sm sm:px-14 sm:py-20 lg:px-20">
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-[#a88a4c]/25" />
          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border border-[#a88a4c]/25" />
          <div className="absolute -left-20 -bottom-32 h-72 w-72 rounded-full bg-[#789477]/10 blur-3xl" />

          <div className="relative flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#947638]">
                {about.cta.eyebrow}
              </span>

              <h2 className="mt-5 text-4xl font-medium leading-tight tracking-tight text-[#263b30] sm:text-5xl">
                {about.cta.title}
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-8 text-[#526157] sm:text-base">
                {about.cta.body}
              </p>
            </div>

            <Link
              href={about.cta.link.href}
              className="inline-flex shrink-0 items-center justify-center gap-5 rounded-sm border border-[#315b43] bg-[#315b43] px-8 py-5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-lg shadow-[#315b43]/15 transition duration-300 hover:-translate-y-1 hover:border-[#c5a66b] hover:bg-[#e8eee4] hover:text-[#315b43] hover:shadow-xl"
            >
              {about.cta.link.label}
              <span className="text-lg">↗</span>
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}
