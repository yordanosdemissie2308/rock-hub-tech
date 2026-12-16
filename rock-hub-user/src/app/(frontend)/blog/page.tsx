
import type { Metadata } from 'next'
import { PageIntro } from '@/components/CompanySite'
import { BlogExplorer } from '@/components/BlogComponents'
import { getBlogCategories, getBlogPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Read Rock Hub Technology perspectives on software, digital products, innovation, and technology in Ethiopia.',
}

export default async function BlogPage() {
  const [result, categories] = await Promise.all([
    getBlogPosts('blog'),
    getBlogCategories(),
  ])

  const postCount = result.totalDocs ?? result.docs.length
  const categoryCount = categories.length

  return (
    <main className="overflow-hidden bg-[#FAFBF8] text-[#26332B]">
      {/* Editorial Hero */}
      <section className="relative isolate overflow-hidden border-b border-[#DCE4D9] bg-gradient-to-br from-[#F8F8F0] via-[#EEF2E9] to-[#E5EDE2]">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#B8C9B2]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-[#D7BD87]/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(#789477_0.7px,transparent_0.7px)] [background-size:24px_24px]" />

        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 sm:px-10 sm:pb-24 sm:pt-20 lg:px-12 lg:pb-28">
          <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="max-w-3xl">
              <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#C5A66B]/40 bg-white/65 px-4 py-2 shadow-sm backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#789477]" />
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#526B55]">
                  Rock Hub Technology · Journal
                </span>
              </div>

              <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-[#263B2D] sm:text-6xl lg:text-7xl">
                Ideas move forward
                <span className="mt-2 block font-serif font-normal italic text-[#789477]">
                  when we share them.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-[#58675B] sm:text-lg">
                Discover perspectives, practical insights, and fresh ideas
                about software engineering, digital products, and the
                technology shaping tomorrow.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#latest-articles"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#315B43] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#315B43]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#789477] hover:text-[#203528]"
                >
                  Explore articles
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </a>

                <span className="text-sm text-[#718071]">
                  Insights for a digital future
                </span>
              </div>
            </div>

            {/* Editorial visual */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-5 rounded-[2.5rem] border border-[#C5A66B]/30 rotate-3" />
              <div className="absolute -inset-2 rounded-[2rem] border border-[#789477]/25 -rotate-2" />

              <div className="relative overflow-hidden rounded-[1.8rem] border border-white/80 bg-white/70 p-8 shadow-[0_25px_80px_rgba(49,91,67,0.12)] backdrop-blur-xl sm:p-10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789477]">
                    The Knowledge Space
                  </span>
                  <span className="text-2xl text-[#C5A66B]">✳</span>
                </div>

                <div className="my-12">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="h-px w-10 bg-[#C5A66B]" />
                    <span className="text-xs uppercase tracking-[0.2em] text-[#8A967F]">
                      Think · Build · Share
                    </span>
                  </div>

                  <p className="font-serif text-4xl leading-tight text-[#315B43] sm:text-5xl">
                    Knowledge
                    <br />
                    creates
                    <br />
                    <span className="italic text-[#B2935D]">possibility.</span>
                  </p>
                </div>

                <div className="flex items-end justify-between border-t border-[#E5EADF] pt-6">
                  <p className="max-w-[180px] text-sm leading-6 text-[#718071]">
                    Exploring ideas that turn technology into meaningful
                    progress.
                  </p>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A66B]/40 bg-[#F5F4EA] text-xl text-[#789477]">
                    ↗
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Blog statistics */}
          <div className="mt-16 grid grid-cols-2 gap-4 border-t border-[#789477]/20 pt-8 sm:max-w-xl">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-[#315B43]">
                {postCount}
                <span className="ml-1 text-[#C5A66B]">+</span>
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[#788678]">
                Published articles
              </p>
            </div>

            <div>
              <p className="text-3xl font-semibold tracking-tight text-[#315B43]">
                {categoryCount}
                <span className="ml-1 text-[#C5A66B]">+</span>
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[#788678]">
                Topics to explore
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Article library */}
      <section
        id="latest-articles"
        className="relative mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#A58A59]">
              From our journal
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#263B2D] sm:text-4xl">
              Explore our latest thinking
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#718071] sm:text-base">
              Ideas, experiences, and perspectives from the world of
              technology and digital innovation.
            </p>
          </div>

          <div className="hidden h-px flex-1 bg-gradient-to-r from-[#D8C69E] to-transparent sm:mb-4 sm:ml-10 sm:block" />
        </div>

        <BlogExplorer
          posts={result.docs}
          totalDocs={result.totalDocs}
          categories={categories}
          available={result.available}
          destination="blog"
        />
      </section>

      {/* Closing statement */}
      <section className="border-t border-[#E2E8DE] bg-[#F0F3EC]">
        <div className="mx-auto max-w-7xl px-6 py-14 text-center sm:px-10 sm:py-16 lg:px-12">
          <p className="font-serif text-2xl italic text-[#526B55] sm:text-3xl">
            Great ideas are worth sharing.
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#718071]">
            We believe progress begins with curiosity, grows through
            collaboration, and creates impact through technology.
          </p>
        </div>
      </section>
    </main>
  )
}
