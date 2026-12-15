
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { PostCard } from '@/components/BlogComponents'
import { getBlogPosts } from '@/lib/blog'
import { company } from '@/lib/company'
import { getSiteContent } from '@/lib/site-content'
import { getPublicProjects } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'Home',
  description:
    'Rock Hub Technology builds digital platforms and software that connect industries and support Ethiopia’s digital future.',
}

export default async function HomePage() {
  const [blogResult, content, allProjects] = await Promise.all([getBlogPosts(), getSiteContent(), getPublicProjects()])
  const latestPosts = blogResult.docs.slice(0, 3)
  const home = content.home
  const hero = home.hero
  const heroLogoUrl = ['/images/rock-logo.png', '/images/rock-hub-log.jpg'].includes(hero.logo.url)
    ? '/images/rock-hub-logo.jpg'
    : hero.logo.url || '/images/rock-hub-logo.jpg'
  const services = content.services.items.filter(service => service.visible)
  const featuredProjects = allProjects.filter(project => project.featured)
  const projects = (featuredProjects.length ? featuredProjects : allProjects).slice(0, home.platforms.count)

  return (
    <main>
      {/* HERO SECTION - LANDING PAGE ONLY */}
      <section className="home-hero relative isolate overflow-hidden bg-[#080d0a] text-white">
        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(198,164,92,0.13),transparent_45%)]" />
          <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#173b29]/30 blur-[120px]" />
          <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#c6a45c]/10 blur-[120px]" />
          <div className="hero-grid absolute inset-0 opacity-[0.12]" />
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-28">

          {/* LEFT SIDE - HERO CONTENT */}
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#c6a45c]/30 bg-[#c6a45c]/5 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#c6a45c]" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d8bd7b]">
                {hero.eyebrow}
              </span>
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
              {hero.titleLead}
              <span className="block text-[#c6a45c]">
                {hero.titleAccent}
              </span>
              {hero.titleTail}
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-400 sm:text-lg">
              {hero.description}
            </p>

            {/* Existing site navigation destinations */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={hero.primary.href}
                className="group inline-flex items-center gap-3 rounded-lg bg-[#c6a45c] px-7 py-4 text-sm font-bold text-[#080d0a] transition-all duration-300 hover:-translate-y-1 hover:bg-[#dfc17c] hover:shadow-[0_12px_35px_rgba(198,164,92,0.25)]"
              >
                {hero.primary.label}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href={hero.secondary.href}
                className="inline-flex items-center gap-3 rounded-lg border border-white/20 px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-[#c6a45c] hover:bg-[#c6a45c]/10 hover:text-[#d8bd7b]"
              >
                {hero.secondary.label}
                <span>↗</span>
              </Link>
            </div>

            {/* Hero highlights */}
            <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-7">
              {hero.highlights.map((highlight) => (
                <div key={highlight.title}>
                  <p className="text-lg font-bold text-[#c6a45c] sm:text-2xl">
                    {highlight.title}
                  </p>
                  <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                    {highlight.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT SIDE - INTERACTIVE LOGO */}
          <div className="relative flex items-center justify-center">
            <div className="home-visual group relative isolate flex aspect-square w-full max-w-[560px] items-center justify-center overflow-hidden rounded-3xl border border-[#c6a45c]/25 bg-gradient-to-br from-[#14251c] via-[#0b120e] to-[#080b09] p-6 shadow-[0_25px_100px_rgba(0,0,0,0.45)] sm:p-10">

              {/* Background glow */}
              <div className="absolute left-1/2 top-1/2 h-[65%] w-[65%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c6a45c]/10 blur-[75px] transition-all duration-700 group-hover:bg-[#c6a45c]/20" />

              {/* Decorative rings */}
              <div className="hero-orbit hero-orbit-one" />
              <div className="hero-orbit hero-orbit-two" />

              {/* Corner decorations */}
              <div className="absolute left-6 top-6 h-10 w-10 border-l border-t border-[#c6a45c]/60" />
              <div className="absolute right-6 top-6 h-10 w-10 border-r border-t border-[#c6a45c]/60" />
              <div className="absolute bottom-6 left-6 h-10 w-10 border-b border-l border-[#c6a45c]/60" />
              <div className="absolute bottom-6 right-6 h-10 w-10 border-b border-r border-[#c6a45c]/60" />

              {/* Company logo */}
              <div className="hero-logo-wrap relative z-10 flex h-full w-full items-center justify-center">
                <Image
                  src={heroLogoUrl}
                  alt={hero.logo.alt || 'Rock Hub Technology company logo'}
                  width={900}
                  height={900}
                  priority
                  unoptimized={heroLogoUrl === '/images/rock-hub-logo.jpg'}
                  sizes="(max-width: 1024px) 90vw, 45vw"
                  className="hero-logo h-auto max-h-[420px] w-full max-w-[520px] object-contain transition-all duration-700 ease-out group-hover:scale-105 group-hover:drop-shadow-[0_0_35px_rgba(198,164,92,0.35)]"
                />
              </div>

              {/* Floating decorative elements */}
              <span className="absolute right-[15%] top-[20%] h-3 w-3 rounded-full bg-[#c6a45c] shadow-[0_0_20px_#c6a45c]" />
              <span className="absolute bottom-[20%] left-[15%] h-2 w-2 rounded-full bg-[#d8bd7b] shadow-[0_0_15px_#d8bd7b]" />

              {/* Floating company label */}
              <div className="absolute bottom-6 left-6 right-6 z-20 flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-5 py-4 backdrop-blur-xl">
                <div>
                  <span className="block text-[10px] font-semibold tracking-[0.3em] text-[#c6a45c]">
                    ROCK HUB TECHNOLOGY
                  </span>
                  <strong className="mt-1 block text-sm text-white sm:text-base">
                    Beyond every dimension.
                  </strong>
                </div>

                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c6a45c]/40 text-[#c6a45c] transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#c6a45c] group-hover:text-black">
                  ↗
                </span>
              </div>

              {/* Top label */}
              <span className="absolute right-6 top-6 text-xs tracking-[0.25em] text-white/40">
                EST. TECHNOLOGY
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* OUR PHILOSOPHY */}
      <section className="section-wrap grid gap-12 lg:grid-cols-[.72fr_1.28fr]">
        <div>
          <p className="eyebrow dark">{home.philosophy.eyebrow}</p>
          <h2 className="section-title mt-4">
            {home.philosophy.title} <em>{home.philosophy.accent}</em>
          </h2>
        </div>

        <div>
          <p className="text-xl leading-9">
            {home.philosophy.quote}
          </p>
          <p className="mt-5 max-w-2xl leading-8 text-black/65">
            {home.philosophy.body}
          </p>
          <Link href={home.philosophy.link.href} className="text-link mt-7 inline-block">
            {home.philosophy.link.label} →
          </Link>
        </div>
      </section>

      {/* SERVICES */}
      <section className="bg-[#f3f5f0] px-5 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="section-heading">
            <div>
              <p className="eyebrow dark">{home.services.eyebrow}</p>
              <h2 className="section-title mt-4">
                {home.services.title} <em>{home.services.accent}</em>
              </h2>
            </div>
            <Link href={home.services.link.href} className="text-link">
              {home.services.link.label} →
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.slice(0, home.services.count).map((service, index) => (
              <article key={service.title} className="surface-card home-service">
                <span className="service-index">0{index + 1}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <Link href={`/services#service-${index + 1}`}>
                  Learn more <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SELECTED PLATFORMS */}
      <section className="section-wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow dark">{home.platforms.eyebrow}</p>
            <h2 className="section-title mt-4">
              {home.platforms.title} <em>{home.platforms.accent}</em>
            </h2>
          </div>
          <Link href={home.platforms.link.href} className="text-link">
            {home.platforms.link.label} →
          </Link>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {projects.map((project, index) => {
            const imageUrl = project.coverImageUrl || project.logoUrl || ''
            return <article key={project.slug} className="surface-card featured-project">
              {imageUrl && <div className="mb-5 aspect-[16/10] overflow-hidden rounded-xl bg-[#f3f5f0]"><img src={imageUrl} alt={project.name} className="h-full w-full object-cover"/></div>}
              <span className="project-number">0{index + 1}</span>
              <p className="eyebrow dark mt-5">{project.sector || 'Project'}</p>
              <h3>{project.name}</h3>
              <p>{project.shortDescription || project.description}</p>
              <Link href={'/projects/' + project.slug}>
                View platform overview ?
              </Link>
            </article>
          })}        </div>
      </section>

      {/* TECHNOLOGY STACK */}
      <section className="stack-section">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[.8fr_1.2fr] lg:px-10">
          <div>
            <p className="eyebrow">{home.stack.eyebrow}</p>
            <h2 className="section-title mt-4 text-white">
              {home.stack.title} <em>{home.stack.accent}</em>
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/65">
              {home.stack.body}
            </p>
            <Link
              href={home.stack.link.href}
              className="text-link mt-7 inline-block text-white"
            >
              {home.stack.link.label} →
            </Link>
          </div>

          <div className="stack-mini-grid">
            {home.stack.items.map(
              (item, index) => (
                <div key={item}>
                  <span>0{index + 1}</span>
                  <strong>{item}</strong>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* WHY WORK WITH US */}
      <section className="section-wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow dark">{home.why.eyebrow}</p>
            <h2 className="section-title mt-4">
              {home.why.title} <em>{home.why.accent}</em>
            </h2>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {home.why.items.map((item, index) => (
            <article key={item.title} className="value-card">
              <span>0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* OUR PROCESS */}
      <section className="bg-[#133b2e] px-5 py-20 text-white lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="eyebrow">{home.process.eyebrow}</p>
          <h2 className="section-title mt-4 text-white">
            {home.process.title} <em>{home.process.accent}</em>
          </h2>

          <div className="process-steps mt-10">
            {home.process.steps.map((step, index) => (
              <article key={step.title}>
                <span>0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="section-wrap">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow dark">Industries and communities</p>
            <h2 className="section-title mt-4">
              Technology that meets <em>different needs.</em>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-black/65">
              Rock Hub’s existing platforms span digital giving, financial
              participation, entertainment, fashion, commerce, and social
              connection. We bring the same listening and engineering
              discipline to new challenges.
            </p>
          </div>

          <div className="industry-tags">
            {[
              'Financial services',
              'Social impact',
              'Media and entertainment',
              'Commerce',
              'Fashion and design',
              'Public services',
            ].map((item) => (
              <span key={item}>
                {item}
                <b>↗</b>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST INSIGHTS */}
      <section className="bg-[#f3f5f0] px-5 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="section-heading">
            <div>
              <p className="eyebrow dark">Latest insights</p>
              <h2 className="section-title mt-4">
                Ideas shared for progress.
              </h2>
            </div>
            <Link href="/blog" className="text-link">
              Visit the blog →
            </Link>
          </div>

          {latestPosts.length > 0 ? (
            <div className="mt-9 grid gap-5 md:grid-cols-3">
              {latestPosts.map((post) => (
                <PostCard key={post.id} post={post} hrefBase="/insights" />
              ))}
            </div>
          ) : (
            <p className="mt-7 text-sm text-black/55">
              {blogResult.available
                ? 'New stories will appear here as they are published.'
                : 'Insights will appear when the content service is connected.'}
            </p>
          )}
        </div>
      </section>

      {/* CONTACT CALL TO ACTION */}
      <section className="contact-band">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-16 md:flex-row md:items-center md:justify-between lg:px-10">
          <div>
            <p className="eyebrow dark">Build with us</p>
            <h2 className="section-title mt-4 max-w-3xl">
              Have a challenge worth solving?
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-black/65">
              Tell us what you’re working toward. We’re open to product,
              investment, and technology collaboration conversations.
            </p>
          </div>

          <Link href="/contact" className="button-dark shrink-0">
            Start a conversation ↗
          </Link>
        </div>
      </section>

      {/* CONTACT DETAILS */}
      <section className="border-t border-black/10 bg-white px-5 py-14 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow dark">Contact Rock Hub</p>
            <h2 className="mt-3 font-display text-3xl">
              Ethiopia · United States
            </h2>
            <p className="mt-2 text-sm text-black/60">
              Business, investment, and technology collaboration inquiries.
            </p>
          </div>

          <div className="grid gap-2">
            {company.phones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replaceAll(' ', '')}`}
                className="text-sm hover:text-[#49644a]"
              >
                {phone}
              </a>
            ))}
            <Link className="text-link mt-2" href="/contact">
              Contact our team →
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section">
        <div className="section-wrap grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="eyebrow dark">Frequently asked questions</p>
            <h2 className="section-title mt-4">
              A few things you may want to <em>know.</em>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7">
              Have a question about a specific project? Tell us about it and
              we can talk through the details.
            </p>
            <Link href="/contact" className="text-link mt-6 inline-block">
              Ask us directly →
            </Link>
          </div>

          <div className="faq-list">
            {[
              [
                'What kinds of software projects do you take on?',
                'Rock Hub works on digital platforms and business software, including web and mobile products, enterprise systems, and connected services. We can discuss your needs and determine whether there is a good fit.',
              ],
              [
                'How long does a project take?',
                'Timing depends on project scope, integrations, and delivery priorities. After an initial conversation, we can help define a practical scope and timeline.',
              ],
              [
                'How do you price a project?',
                'We prepare estimates around the requirements, scope, and delivery approach. Contact us with an outline of what you are looking to build to start that discussion.',
              ],
              [
                'Can you work with an existing product or team?',
                'We can discuss extending an existing platform, integrating systems, or collaborating with your team. The best approach depends on your current technology and goals.',
              ],
              [
                'Do you provide ongoing maintenance and support?',
                'Ongoing support and software maintenance are among our services. We can discuss the level of support that suits your product and operating needs.',
              ],
            ].map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
