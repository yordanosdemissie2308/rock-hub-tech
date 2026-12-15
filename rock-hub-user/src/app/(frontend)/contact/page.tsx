import type { Metadata } from "next"
import { company } from "@/lib/company"
import { PageIntro } from "@/components/CompanySite"
import { InquiryForm } from "./InquiryForm"

export const metadata: Metadata = { title: "Contact Us", description: "Contact Rock Hub Technology in Ethiopia and the United States or send a business inquiry." }
export default function ContactPage() {
  return <main>
    <PageIntro kicker="Contact Rock Hub Technology" title={Let's build the next possibility together.} description="Reach our team about partnerships, investment, technology collaboration, press, or a general inquiry." />
    <section className="section-wrap grid gap-14 lg:grid-cols-[.75fr_1.25fr]">
      <aside>
        <p className="eyebrow dark">Talk with us</p>
        <h2 className="section-title mt-4">Open to <em>cooperation.</em></h2>
        <p className="mt-5 text-sm leading-7 text-black/60">We welcome conversations with investors, businesses, innovators, and communities. Share your goal and we will help you find the right next step.</p>
        <div className="mt-9 border-t border-black/10 pt-6">
          <p className="text-xs uppercase tracking-[.17em] text-[#987522]">Locations</p>
          <p className="mt-3">{company.locations.join(" · ")}</p>
          <p className="mt-2 text-xs text-black/45">Regional presence; street addresses not provided.</p>
        </div>
        <div className="mt-8 border-t border-black/10 pt-6">
          <p className="text-xs uppercase tracking-[.17em] text-[#987522]">Official phone numbers</p>
          <div className="mt-4 grid gap-3">{company.phones.map(phone => <a key={phone} href={`tel:${phone.replaceAll(" ", "")}`} className="text-lg transition-colors hover:text-[#987522]">{phone}</a>)}</div>
        </div>
        <div className="mt-8 border-t border-black/10 pt-6">
          <p className="text-xs uppercase tracking-[.17em] text-[#987522]">What to include</p>
          <ul className="mt-4 grid gap-2 text-sm leading-7 text-black/65">
            <li>• Your project goal or challenge</li>
            <li>• Timeline or preferred next step</li>
            <li>• Any relevant platform or service area</li>
          </ul>
        </div>
      </aside>
      <div className="border border-black/10 bg-white p-6 shadow-[0_10px_30px_rgba(16,39,29,0.04)] sm:p-9">
        <p className="eyebrow dark mb-7">Send an inquiry</p>
        <InquiryForm />
      </div>
    </section>
  </main>
}
