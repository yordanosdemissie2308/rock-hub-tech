
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { PostCard } from '@/components/BlogComponents'
import { TechnologyEcosystem } from '@/components/TechnologyEcosystem'
import { getBlogPosts } from '@/lib/blog'
import { company } from '@/lib/company'
import { getSiteContent } from '@/lib/site-content'
import { getPublicProjects } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'Home',
  description:
    'Rock Hub Technology builds digital platforms and software that connect industries and support Ethiopiaâ€™s digital future.',
}

type DataObject = Record<string, unknown>

const asObject = (value: unknown): DataObject =>
  value !== null && typeof value === 'object'
    ? (value as DataObject)
    : {}

const asArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : []

const read = (source: unknown, ...keys: string[]): unknown => {
  const object = asObject(source)

  for (const key of keys) {
    if (object[key] !== undefined && object[key] !== null) {
      return object[key]
    }
  }

  return undefined
}

const text = (
  source: unknown,
  keys: string[],
  fallback = '',
): string => {
  const value = read(source, ...keys)
  return typeof value === 'string' && value.trim()
    ? value
    : fallback
}

const number = (
  source: unknown,
  keys: string[],
  fallback: number,
): number => {
  const value = read(source, ...keys)
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : fallback
}

const items = (source: unknown, ...keys: string[]): unknown[] =>
  asArray(read(source, ...keys))

const fallbackServices = [
  {
    title: 'Software Development',
    description:
      'Custom software solutions designed around your business needs, workflows, and long-term goals.',
  },
  {
    title: 'Web Development',
    description:
      'Modern, responsive websites and digital platforms that deliver exceptional experiences.',
  },
  {
    title: 'Mobile Applications',
    description:
      'Practical mobile experiences that connect businesses with customers wherever they are.',
  },
  {
    title: 'UI/UX Design',
    description:
      'Thoughtful digital experiences built around usability, clarity, and meaningful interactions.',
  },
]

const fallbackTechnologies = [
  'React',
  'Next.js',
  'Node.js',
  'TypeScript',
  'NestJS',
  'PostgreSQL',
  'Supabase',
  'Tailwind CSS',
]

const fallbackValues = [
  {
    title: 'Innovation',
    description:
      'We explore better ways to solve problems and create meaningful digital experiences.',
  },
  {
    title: 'Quality',
    description:
      'We focus on reliable engineering, thoughtful design, and attention to detail.',
  },
  {
    title: 'Collaboration',
    description:
      'We work closely with clients and teams to turn ideas into practical solutions.',
  },
  {
    title: 'Commitment',
    description:
      'We believe in building lasting relationships through dependable work.',
  },
]

const fallbackProcess = [
  {
    title: 'Discover',
    description:
      'We understand your goals, challenges, users, and project requirements.',
  },
  {
    title: 'Plan',
    description:
      'We define the solution, priorities, and delivery roadmap.',
  },
  {
    title: 'Build',
    description:
      'We design, develop, and test your solution with quality at every stage.',
  },
  {
    title: 'Deliver',
    description:
      'We launch, support, and continuously improve your digital product.',
  },
]

const fallbackIndustries = [
  'Education',
  'Healthcare',
  'Finance',
  'Retail & Commerce',
  'Logistics',
  'Enterprise',
]

const fallbackFaqs = [
  {
    question: 'What services does Rock Hub Technology provide?',
    answer:
      'We provide software development, web development, mobile application development, UI/UX design, and technology consulting.',
  },
  {
    question: 'Can you build a custom platform for my business?',
    answer:
      'Yes. We develop tailored digital platforms based on your business requirements, workflows, and long-term objectives.',
  },
  {
    question: 'Do you work with businesses outside Ethiopia?',
    answer:
      'Yes. We welcome opportunities to collaborate with businesses and teams in Ethiopia and internationally.',
  },
  {
    question: 'How do I start a project?',
    answer:
      'Contact our team through the contact page. Share your idea and requirements, and we can discuss the next steps.',
  },
]

export default async function HomePage() {
  const [blogResult, content, allProjects] = await Promise.all([
    getBlogPosts(),
    getSiteContent(),
    getPublicProjects(),
  ])

  const site = asObject(content)
  const home = asObject(site.home)
  const hero = asObject(home.hero)
  const philosophy = asObject(home.philosophy)
  const platforms = asObject(home.platforms)
  const technology = asObject(home.technology)
  const whyUs = asObject(home.whyUs)
  const process = asObject(home.process)
  const industriesSection = asObject(home.industries)
  const insights = asObject(home.insights)
  const contact = asObject(home.contact)
  const faqSection = asObject(home.faq)

  const blogDocs = items(blogResult, 'docs').slice(0, 3)

  const configuredLogo = text(
    hero.logo,
    ['url'],
    '/images/rock-hub-logo.jpg',
  )

  const heroLogoUrl = [
    '/images/rock-logo.png',
    '/images/rock-hub-log.jpg',
  ].includes(configuredLogo)
    ? '/images/rock-hub-logo.jpg'
    : configuredLogo

  const heroHighlights = items(hero, 'highlights')

  const serviceContent = asObject(site.services)

  const services = items(serviceContent, 'items')
    .filter((item) => asObject(item).visible !== false)
    .slice(0, number(home.services, ['count'], 4))

  const featuredProjects = allProjects.filter(
    (project) => asObject(project).featured === true,
  )

  const projectLimit = number(platforms, ['count'], 3)

  const projects = (
    featuredProjects.length > 0 ? featuredProjects : allProjects
  ).slice(0, Math.max(1, projectLimit))

  const technologies = items(technology, 'items', 'technologies')
  const values = items(whyUs, 'items', 'values')
  const processSteps = items(process, 'steps', 'items')
  const industries = items(industriesSection, 'items')
  const faqs = items(faqSection, 'items', 'faqs')

  const phones = Array.isArray(company.phones)
    ? company.phones
    : []

  return (
    <main className="overflow-hidden bg-[#f7f6f1] text-[#18251e]">

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#10271d] text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_20%,rgba(198,164,92,0.19),transparent_38%),radial-gradient(ellipse_at_10%_90%,rgba(32,79,54,0.65),transparent_48%)]" />

        <div className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="mx-auto grid min-h-[690px] max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
          <div className="relative z-10 max-w-3xl">

            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#d8bd7b]/30 bg-white/[0.05] px-4 py-2 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#d8bd7b]" />
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#e0ca94]">
                {text(hero, ['eyebrow'], 'ROCK HUB TECHNOLOGY')}
              </span>
            </div>

            <h1 className="max-w-4xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[76px]">
              {text(hero, ['titleLead'], 'Technology that')}{' '}
              <span className="text-[#d8bd7b]">
                {text(hero, ['titleAccent'], 'moves business')}
              </span>{' '}
              {text(hero, ['titleTail'], 'forward.')}
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-[#d0d8d1] sm:text-lg">
              {text(
                hero,
                ['description'],
                'We build practical digital products, modern software, and technology solutions that help businesses grow and create lasting impact.',
              )}
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href={text(hero.primaryCta, ['url', 'href'], '/contact')}
                className="group inline-flex items-center gap-3 rounded-full bg-[#d0b16d] px-7 py-4 text-sm font-bold text-[#17231a] transition duration-300 hover:-translate-y-1 hover:bg-[#e3ca91] hover:shadow-xl"
              >
                {text(hero.primaryCta, ['label', 'text'], 'Start a project')}
                <span className="transition-transform group-hover:translate-x-1">
                  â†’
                </span>
              </Link>

              <Link
                href={text(hero.secondaryCta, ['url', 'href'], '/projects')}
                className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-4 text-sm font-semibold text-white transition hover:border-[#d8bd7b] hover:bg-white/[0.07]"
              >
                {text(hero.secondaryCta, ['label', 'text'], 'Explore our work')}
                <span className="text-[#d8bd7b]">â†—</span>
              </Link>
            </div>

            {heroHighlights.length > 0 && (
              <div className="mt-16 grid max-w-2xl grid-cols-1 gap-6 border-t border-white/15 pt-8 sm:grid-cols-3">
                {heroHighlights.slice(0, 3).map((item, index) => {
                  const highlight = asObject(item)

                  return (
                    <div key={index}>
                      <p className="text-lg font-semibold text-[#e0c783]">
                        {text(highlight, ['title', 'value'], '01')}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#c0cbc2]">
                        {text(highlight, ['description', 'text'])}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* LOGO VISUAL */}
          <div className="relative mx-auto flex w-full max-w-[480px] items-center justify-center">
            <div className="absolute aspect-square w-[95%] rounded-full border border-[#d8bd7b]/20" />
            <div className="absolute aspect-square w-[75%] rounded-full border border-white/10" />
            <div className="absolute aspect-square w-[55%] rounded-full border border-[#d8bd7b]/25" />

            <div className="absolute h-80 w-80 rounded-full bg-[#d0b16d]/10 blur-[90px]" />

            <div className="relative flex aspect-square w-[80%] items-center justify-center rounded-full border border-[#d8bd7b]/30 bg-gradient-to-br from-[#1c3b2b] via-[#10271d] to-[#0b1c14] p-9 shadow-[0_30px_100px_rgba(0,0,0,0.35)]">
              <div className="absolute inset-4 rounded-full border border-white/[0.08]" />
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                <Image
                  src={heroLogoUrl}
                  alt="Rock Hub Technology logo"
                  width={420}
                  height={420}
                  priority
                  unoptimized
                  className="h-full w-full object-contain p-8"
                />
              </div>
            </div>

            <div className="absolute -right-1 top-[17%] rounded-2xl border border-white/10 bg-[#173526]/95 px-5 py-4 shadow-2xl backdrop-blur-xl sm:-right-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d8bd7b]">
                Our approach
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                Beyond every dimension.
              </p>
            </div>

            <div className="absolute -bottom-2 left-0 rounded-2xl border border-white/10 bg-[#173526]/95 px-5 py-4 shadow-2xl backdrop-blur-xl sm:-left-7">
              <p className="text-xs text-[#c0cbc2]">
                Technology with purpose
              </p>
              <p className="mt-1 text-sm font-semibold text-[#e0c783]">
                Ideas into impact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="bg-[#f7f6f1] px-6 py-24 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
              {text(philosophy, ['eyebrow'], 'Our philosophy')}
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {text(philosophy, ['title'], 'Technology should create')}{' '}
              <span className="text-[#24543b]">
                {text(philosophy, ['titleAccent', 'accent'], 'meaningful progress.')}
              </span>
            </h2>
          </div>

          <div className="flex flex-col justify-center">
            <p className="border-l-2 border-[#b99a59] pl-6 text-xl font-medium leading-9 text-[#26372c]">
              {text(
                philosophy,
                ['quote'],
                'We believe technology is most powerful when it solves real problems and opens new possibilities.',
              )}
            </p>

            <p className="mt-6 max-w-2xl leading-8 text-[#66736a]">
              {text(
                philosophy,
                ['description', 'body'],
                'At Rock Hub Technology, we combine thoughtful design, strong engineering, and a practical understanding of business to create digital solutions that make a difference.',
              )}
            </p>

            <Link
              href="/about"
              className="mt-8 inline-flex w-fit items-center gap-3 text-sm font-bold text-[#24543b] transition hover:gap-5"
            >
              Discover who we are <span>â†’</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="bg-white px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
                {text(home.services, ['eyebrow'], 'What we do')}
              </p>

              <h2 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
                {text(home.services, ['title'], 'Solutions built for')}{' '}
                <span className="text-[#24543b]">
                  {text(home.services, ['titleAccent', 'accent'], 'real-world impact.')}
                </span>
              </h2>
            </div>

            <Link
              href="/services"
              className="inline-flex items-center gap-3 text-sm font-semibold text-[#24543b] transition hover:gap-5"
            >
              Explore all services <span>â†’</span>
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(services.length ? services : fallbackServices).map((item, index) => {
              const service = asObject(item)

              return (
                <Link
                  href={`/services#service-${index + 1}`}
                  key={index}
                  className="group relative flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-[#e8e6de] bg-[#fbfaf6] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#c5aa70] hover:shadow-[0_20px_50px_rgba(27,53,37,0.09)]"
                >
                  <span className="text-sm font-semibold tracking-widest text-[#a88b4d]">
                    0{index + 1}
                  </span>

                  <div className="mt-12">
                    <h3 className="text-xl font-semibold text-[#1c3023] transition group-hover:text-[#987638]">
                      {text(service, ['title', 'name'], `Service ${index + 1}`)}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#69756c]">
                      {text(
                        service,
                        ['description', 'shortDescription'],
                        'Discover how our technology solutions can support your goals.',
                      )}
                    </p>
                  </div>

                  <span className="mt-auto pt-7 text-xl text-[#987638] transition-transform group-hover:translate-x-2">
                    â†’
                  </span>

                  <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-[#24543b]/[0.045] blur-2xl transition group-hover:bg-[#24543b]/[0.10]" />
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* SELECTED PROJECTS */}
      <section className="bg-[#f1f0e9] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
                {text(platforms, ['eyebrow'], 'Selected work')}
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                {text(platforms, ['title'], 'Digital platforms.')}{' '}
                <span className="text-[#24543b]">
                  {text(platforms, ['titleAccent', 'accent'], 'Real solutions.')}
                </span>
              </h2>
            </div>

            <Link
              href="/projects"
              className="inline-flex items-center gap-3 text-sm font-semibold text-[#24543b] transition hover:gap-5"
            >
              View all projects <span>â†’</span>
            </Link>
          </div>

          {projects.length > 0 ? (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((item, index) => {
                const project = asObject(item)
                const slug = text(project, ['slug'])
                const imageUrl = text(project, [
                  'coverImageUrl',
                  'logoUrl',
                  'image',
                ])

                return (
                  <article
                    key={slug || index}
                    className="group overflow-hidden rounded-2xl border border-[#e4e1d8] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(27,53,37,0.10)]"
                  >
                    <Link href={slug ? `/projects/${slug}` : '/projects'}>
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#e8e9df]">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={text(project, ['name', 'title'], 'Rock Hub Technology project')}
                            width={900}
                            height={600}
                            unoptimized
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(198,164,92,0.20),transparent_65%)]">
                            <span className="text-5xl font-semibold text-[#24543b]/50">
                              RH
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-7">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#987638]">
                          {text(project, ['sector', 'category', 'industry'], 'Featured project')}
                        </p>

                        <h3 className="mt-4 text-2xl font-semibold text-[#1c3023] transition group-hover:text-[#987638]">
                          {text(project, ['name', 'title'], 'Featured platform')}
                        </h3>

                        <p className="mt-4 line-clamp-3 text-sm leading-7 text-[#69756c]">
                          {text(
                            project,
                            ['shortDescription', 'description'],
                            'Explore this digital solution and discover its purpose.',
                          )}
                        </p>

                        <span className="mt-7 inline-flex items-center gap-3 text-sm font-bold text-[#24543b]">
                          View platform overview <span>â†’</span>
                        </span>
                      </div>
                    </Link>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e4e1d8] bg-white px-8 py-16 text-center">
              <p className="text-xl font-semibold text-[#1c3023]">
                New projects are on the way.
              </p>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#69756c]">
                We are working on solutions that bring ideas to life. Visit
                our projects page to explore our work.
              </p>
              <Link
                href="/projects"
                className="mt-7 inline-flex rounded-full bg-[#173b29] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#24543b]"
              >
                Explore projects
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="bg-white px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
              {text(technology, ['eyebrow'], 'Our technology')}
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              {text(technology, ['title'], 'The right tools.')}{' '}
              <span className="text-[#24543b]">
                {text(technology, ['titleAccent', 'accent'], 'Built the right way.')}
              </span>
            </h2>

            <p className="mt-6 leading-8 text-[#69756c]">
              {text(
                technology,
                ['description'],
                'We use modern, dependable technologies to create scalable, secure, and maintainable digital products.',
              )}
            </p>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {(technologies.length ? technologies : fallbackTechnologies).map((item, index) => {
              const name =
                typeof item === 'string'
                  ? item
                  : text(item, ['name', 'title', 'label'])

              if (!name) return null

              return (
                <div
                  key={`${name}-${index}`}
                  className="rounded-full border border-[#e3e0d6] bg-[#f7f6f1] px-6 py-3 text-sm font-medium text-[#34463a] transition hover:border-[#b99a59] hover:bg-[#f0ecdf] hover:text-[#173b29]"
                >
                  {name}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* WHY ROCK HUB */}
      <section className="bg-[#f1f0e9] px-6 py-24 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
              {text(whyUs, ['eyebrow'], 'Why Rock Hub')}
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {text(whyUs, ['title'], 'More than technology.')}{' '}
              <span className="text-[#24543b]">
                {text(whyUs, ['titleAccent', 'accent'], 'A committed partner.')}
              </span>
            </h2>

            <p className="mt-7 max-w-lg leading-8 text-[#69756c]">
              {text(
                whyUs,
                ['description'],
                'We combine technical expertise, creativity, and collaboration to help turn complex challenges into useful digital solutions.',
              )}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(values.length ? values : fallbackValues).map((item, index) => {
              const value = asObject(item)

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-[#e4e1d8] bg-white p-7 transition hover:-translate-y-1 hover:border-[#c5aa70] hover:shadow-lg"
                >
                  <span className="text-sm font-bold text-[#a88b4d]">
                    0{index + 1}
                  </span>

                  <h3 className="mt-7 text-xl font-semibold text-[#1c3023]">
                    {text(value, ['title', 'name'], 'Our commitment')}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#69756c]">
                    {text(
                      value,
                      ['description', 'text'],
                      'We bring thoughtful solutions and a commitment to quality to every project.',
                    )}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="bg-white px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
              {text(process, ['eyebrow'], 'How we work')}
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              {text(process, ['title'], 'From idea')}{' '}
              <span className="text-[#24543b]">
                {text(process, ['titleAccent', 'accent'], 'to impact.')}
              </span>
            </h2>

            <p className="mt-6 leading-8 text-[#69756c]">
              {text(
                process,
                ['description'],
                'A clear, collaborative approach that keeps your goals at the center of every stage.',
              )}
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {(processSteps.length ? processSteps : fallbackProcess).map((item, index) => {
              const step = asObject(item)

              return (
                <div key={index} className="relative">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#c5aa70] bg-[#f7f6f1] text-lg font-semibold text-[#8b713d]">
                    0{index + 1}
                  </div>

                  <h3 className="text-xl font-semibold text-[#1c3023]">
                    {text(step, ['title', 'name'], 'Project stage')}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#69756c]">
                    {text(
                      step,
                      ['description', 'text'],
                      'A thoughtful step toward delivering a successful solution.',
                    )}
                  </p>

                  {index !==
                    (processSteps.length
                      ? processSteps.length
                      : fallbackProcess.length) -
                      1 && (
                    <div className="absolute left-16 top-7 hidden h-px w-[calc(100%-2rem)] bg-gradient-to-r from-[#c5aa70]/60 to-transparent lg:block" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="bg-[#f1f0e9] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
                {text(industriesSection, ['eyebrow'], 'Where we create impact')}
              </p>

              <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                {text(industriesSection, ['title'], 'Technology for')}{' '}
                <span className="text-[#24543b]">
                  {text(industriesSection, ['titleAccent', 'accent'], 'every industry.')}
                </span>
              </h2>

              <p className="mt-6 max-w-lg leading-8 text-[#69756c]">
                {text(
                  industriesSection,
                  ['description'],
                  'We create adaptable digital solutions for organizations across different industries and stages of growth.',
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(industries.length ? industries : fallbackIndustries).map((item, index) => {
                const label =
                  typeof item === 'string'
                    ? item
                    : text(item, ['title', 'name', 'label'])

                if (!label) return null

                return (
                  <div
                    key={`${label}-${index}`}
                    className="flex min-h-28 items-end rounded-xl border border-[#e2dfd5] bg-white p-5 transition hover:border-[#c5aa70] hover:shadow-md"
                  >
                    <span className="text-sm font-semibold text-[#34463a]">
                      {label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* LATEST INSIGHTS */}
      <section className="bg-white px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
                {text(insights, ['eyebrow'], 'Ideas and perspectives')}
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                {text(insights, ['title'], 'Latest')}{' '}
                <span className="text-[#24543b]">
                  {text(insights, ['titleAccent', 'accent'], 'insights.')}
                </span>
              </h2>
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-3 text-sm font-semibold text-[#24543b] transition hover:gap-5"
            >
              Explore all insights <span>â†’</span>
            </Link>
          </div>

          {blogDocs.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {blogDocs.map((item, index) => {
                const post = asObject(item)
                const slug = text(post, ['slug'])

                return (
                  <article
                    key={slug || index}
                    className="group flex flex-col rounded-2xl border border-[#e7e4db] bg-[#fbfaf6] p-7 transition hover:-translate-y-1 hover:border-[#c5aa70] hover:shadow-lg"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#987638]">
                      {text(post, ['categoryTitle', 'category', 'type'], 'Rock Hub Insights')}
                    </p>

                    <h3 className="mt-6 text-xl font-semibold leading-8 text-[#1c3023] transition group-hover:text-[#987638]">
                      {text(post, ['title'], 'Discover our latest insights')}
                    </h3>

                    <p className="mt-4 line-clamp-4 text-sm leading-7 text-[#69756c]">
                      {text(
                        post,
                        ['excerpt', 'description', 'metaDescription'],
                        'Explore ideas, perspectives, and updates from Rock Hub Technology.',
                      )}
                    </p>

                    <Link
                      href={slug ? `/blog/${slug}` : '/blog'}
                      className="mt-auto inline-flex items-center gap-3 pt-8 text-sm font-bold text-[#24543b] transition group-hover:gap-5"
                    >
                      Read article <span>â†’</span>
                    </Link>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e7e4db] bg-[#fbfaf6] p-10 text-center">
              <p className="text-lg font-semibold text-[#1c3023]">
                Fresh insights are coming soon.
              </p>
              <p className="mt-3 text-sm text-[#69756c]">
                Visit our blog for updates and perspectives from our team.
              </p>
              <Link
                href="/blog"
                className="mt-6 inline-flex text-sm font-bold text-[#24543b]"
              >
                Visit our blog â†’
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="relative overflow-hidden bg-[#173b29] px-6 py-24 text-white lg:px-10">
        <div className="absolute -right-32 -top-40 h-[450px] w-[450px] rounded-full bg-[#d0b16d]/10 blur-[100px]" />
        <div className="absolute -bottom-40 -left-32 h-[400px] w-[400px] rounded-full bg-[#07130f]/50 blur-[100px]" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#e0c783]">
              {text(contact, ['eyebrow'], 'Letâ€™s build something meaningful')}
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              {text(contact, ['title'], 'Have an idea?')}{' '}
              <span className="text-[#e0c783]">
                {text(contact, ['titleAccent', 'accent'], 'Letâ€™s make it real.')}
              </span>
            </h2>

            <p className="mt-6 max-w-2xl leading-8 text-[#d0d8d1]">
              {text(
                contact,
                ['description'],
                'Tell us about your goals. Letâ€™s explore how the right technology can move your business forward.',
              )}
            </p>
          </div>

          <Link
            href="/contact"
            className="group inline-flex shrink-0 items-center gap-4 rounded-full bg-[#d0b16d] px-8 py-5 text-sm font-bold text-[#17231a] transition duration-300 hover:-translate-y-1 hover:bg-[#e3ca91] hover:shadow-xl"
          >
            Start a conversation
            <span className="text-lg transition-transform group-hover:translate-x-1">
              â†’
            </span>
          </Link>
        </div>
      </section>

      {/* CONTACT DETAILS */}
      <section className="border-t border-[#e7e4db] bg-[#f7f6f1] px-6 py-16 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#987638]">
              Connect with us
            </p>

            <h2 className="mt-4 text-3xl font-semibold text-[#1c3023]">
              Letâ€™s talk about your next project.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#69756c]">
              Have a question, an idea, or a project in mind? Our team would
              be happy to hear from you.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-4">
            {phones.map((phone, index) => (
              <a
                key={`${phone}-${index}`}
                href={`tel:${String(phone).replace(/[^\d+]/g, '')}`}
                className="w-fit text-lg font-medium text-[#34463a] transition hover:text-[#987638]"
              >
                {phone}
              </a>
            ))}

            <Link
              href="/contact"
              className="mt-3 inline-flex w-fit items-center gap-3 text-sm font-bold text-[#24543b] hover:gap-5"
            >
              Contact our team <span>â†’</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#987638]">
              Frequently asked questions
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Good questions.
              <span className="text-[#24543b]"> Clear answers.</span>
            </h2>
          </div>

          <div className="space-y-4">
            {(faqs.length ? faqs : fallbackFaqs).map((item, index) => {
              const faq = asObject(item)

              return (
                <details
                  key={index}
                  className="group rounded-xl border border-[#e7e4db] bg-[#fbfaf6] p-6 open:border-[#c5aa70]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left text-base font-semibold text-[#1c3023] marker:hidden">
                    {text(faq, ['question', 'title'], 'How can we help?')}

                    <span className="shrink-0 text-xl font-normal text-[#987638] transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>

                  <p className="mt-5 max-w-3xl text-sm leading-7 text-[#69756c]">
                    {text(
                      faq,
                      ['answer', 'description'],
                      'Contact our team and we will be happy to discuss your requirements.',
                    )}
                  </p>
                </details>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}

