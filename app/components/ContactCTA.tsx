import Eyebrow from './Eyebrow';
import ContactForm from './ContactForm';

export default function ContactCTA() {
  return (
    <section id="contact" className="bg-[#0F172A] py-24 border-t border-[#1E293B] scroll-mt-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          <div>
            <Eyebrow>Get in touch</Eyebrow>
            <h2 className="mt-6 font-syne text-4xl md:text-5xl font-bold text-[#E2E8F0] mb-6">
              Let&apos;s talk.
            </h2>
            <p className="text-[#94A3B8] leading-relaxed mb-8">
              Tell me a bit about your business and I&apos;ll get back to you
              within a day to set up a free 30-minute call. No pressure, just an
              honest chat about whether AI can actually help.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-[#22C55E]" />
                <span className="text-sm text-[#94A3B8]">You&apos;ll work with me, not a junior.</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-[#22C55E]" />
                <span className="text-sm text-[#94A3B8]">I reply within 24 hours.</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-[#22C55E]" />
                <span className="text-sm text-[#94A3B8]">I&apos;m in Bath and happy to meet in person.</span>
              </div>
            </div>
          </div>
          <div>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
