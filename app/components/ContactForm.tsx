'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Script from 'next/script';

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    turnstile: {
      render: (container: string | HTMLElement, options: object) => string;
      reset: (widgetId: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!;

const enquiryOptions = [
  'Discovery call',
  'AI Audit',
  'AI transformation / consultancy',
  'Website packages',
  'Bespoke build',
  'Not sure yet',
];

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    business_name: '',
    package: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const widgetRef = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Pre-select "Discovery call" when arriving from a "Request a discovery call" CTA
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('enquiry') === 'discovery') {
      setFormData((d) => ({ ...d, package: 'Discovery call' }));
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  function onTurnstileLoad() {
    if (containerRef.current && !widgetRef.current) {
      widgetRef.current = window.turnstile.render(containerRef.current, {
        sitekey: SITE_KEY,
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(null),
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!turnstileToken) {
      return;
    }

    setStatus('loading');

    // Verify Turnstile token
    const verifyResponse = await fetch('/api/verify-turnstile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: turnstileToken }),
    });

    if (!verifyResponse.ok) {
      setStatus('error');
      if (widgetRef.current) window.turnstile.reset(widgetRef.current);
      setTurnstileToken(null);
      return;
    }

    const { error } = await supabase
      .from('contact_submissions')
      .insert([formData]);

    if (error) {
      setStatus('error');
    } else {
      // Send email notification
      await fetch('/api/seed-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'manual_event_SUBMIT', {
          event_category: 'contact',
          event_label: 'Contact Form Submission',
        });
      }
      setStatus('success');
      setFormData({ name: '', email: '', business_name: '', package: '', message: '' });
    }
  }

  if (status === 'success') {
    return (
      <div className="border border-[#1E293B] p-8 bg-[#111827]">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          <span className="text-xs tracking-[0.2em] uppercase text-[#94A3B8]">Message received</span>
        </div>
        <h3 className="font-syne text-2xl font-bold text-[#E2E8F0] mb-3">Thank you.</h3>
        <p className="text-sm text-[#94A3B8] leading-relaxed">Your message has been received. Daniel will be in touch within 24 hours.</p>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="lazyOnload"
        onLoad={onTurnstileLoad}
      />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-[#94A3B8] block mb-1.5">Your name *</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder-[#64748B] focus:outline-none focus:border-[#22C55E] transition-colors rounded-lg"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-[#94A3B8] block mb-1.5">Email address *</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder-[#64748B] focus:outline-none focus:border-[#22C55E] transition-colors rounded-lg"
              placeholder="hello@yourbusiness.com"
            />
          </div>
        </div>

        <div>
          <label className="text-xs tracking-[0.15em] uppercase text-[#94A3B8] block mb-1.5">Business name</label>
          <input
            type="text"
            name="business_name"
            value={formData.business_name}
            onChange={handleChange}
            className="w-full border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder-[#64748B] focus:outline-none focus:border-[#22C55E] transition-colors rounded-lg"
            placeholder="Your Business Ltd"
          />
        </div>

        <div>
          <label className="text-xs tracking-[0.15em] uppercase text-[#94A3B8] block mb-1.5">What are you looking for?</label>
          <select
            name="package"
            value={formData.package}
            onChange={handleChange}
            className="w-full border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] focus:outline-none focus:border-[#22C55E] transition-colors rounded-lg"
          >
            <option value="">Select an option</option>
            {enquiryOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs tracking-[0.15em] uppercase text-[#94A3B8] block mb-1.5">Tell us about your project *</label>
          <textarea
            name="message"
            required
            value={formData.message}
            onChange={handleChange}
            rows={5}
            className="w-full border border-[#334155] bg-[#0F172A] px-4 py-3 text-sm text-[#E2E8F0] placeholder-[#64748B] focus:outline-none focus:border-[#22C55E] transition-colors resize-none rounded-lg"
            placeholder="Tell us about your business, what you need and your ideal timeline..."
          />
        </div>

        {/* Turnstile widget */}
        <div ref={containerRef} />

        {status === 'error' && (
          <p className="text-sm text-red-500">Something went wrong. Please try again or email hello@seed-digital.ai directly.</p>
        )}

        <button
          type="submit"
          disabled={status === 'loading' || !turnstileToken}
          className="bg-[#A3E635] text-[#0F172A] px-8 py-4 text-sm tracking-wide hover:bg-[#A3E635]/90 transition-colors disabled:opacity-50 self-start rounded-xl"
        >
          {status === 'loading' ? 'Sending...' : 'Send message'}
        </button>
      </form>
    </>
  );
}