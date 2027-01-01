import { useEffect, useState } from 'react';
import { Copy, Check, Mail, Send, Sparkles } from 'lucide-react';
import { CATEGORIES, STUDIO_INFO } from '../data/catalog';
import type { CategoryId, ProjectBriefDraft } from '../types/studio';

interface ContactSectionProps {
  draft: ProjectBriefDraft | null;
}

export function ContactSection({ draft }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<CategoryId>('commercials');
  const [format, setFormat] = useState('16:9 + 9:16 Bundle (30–60s)');
  const [timeline, setTimeline] = useState('Within 7–10 days');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!draft) return;
    if (draft.category) setCategory(draft.category);
    if (draft.referenceTitle) setReference(draft.referenceTitle);
  }, [draft]);

  const activeCategory = CATEGORIES.find((c) => c.id === category);

  const buildBriefText = () => {
    const lines = [
      `Hi Fatai,`,
      ``,
      `I would like to commission a custom video with AI Animation Studio.`,
      ``,
      `Name: ${name || '—'}`,
      `Reply Email: ${email || '—'}`,
      `Brand / Product: ${brand || '—'}`,
      `Video Style: ${activeCategory ? `${activeCategory.num}. ${activeCategory.title}` : category}`,
      `Format & Length: ${format}`,
      `Target Delivery: ${timeline}`,
    ];
    if (reference.trim()) {
      lines.push(`Style Reference: ${reference.trim()}`);
    }
    lines.push(``, `Project Notes:`, notes.trim() || 'Looking forward to discussing our concept and scope.');
    return lines.join('\n');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2400);
    } catch {
      setCopiedBrief(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);

    const subject = encodeURIComponent(
      `Video Brief — ${brand.trim() || name.trim()} (${activeCategory?.shortTitle || 'Custom Film'})`
    );
    const body = encodeURIComponent(buildBriefText());
    window.location.href = `mailto:${STUDIO_INFO.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative z-10 border-t border-white/[0.07] bg-[#090B11]/65 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left direct contact column */}
          <div className="reveal flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-[13px] font-medium text-blue-300/95">
                Start a Project
              </p>
              <h2
                className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold tracking-[-0.025em] text-white"
                style={{ textWrap: 'balance' }}
              >
                Ready to bring your idea to life?
              </h2>
              <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-slate-400">
                Tell Fatai about your product, goal, and timeline. Every brief opens a
                prefilled email directly to the studio so you get a clear quote and timeline
                fast.
              </p>

              {/* Direct Email Card */}
              <div className="mt-8 rounded-2xl border border-white/[0.09] bg-[#0D1017] p-6">
                <p className="text-[12.5px] text-slate-400">Direct studio email</p>
                <a
                  href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
                    'Custom Video Inquiry — AI Animation Studio'
                  )}`}
                  className="mt-1.5 block break-all font-display text-xl font-semibold text-white transition-colors hover:text-blue-300 sm:text-2xl"
                >
                  {STUDIO_INFO.email}
                </a>

                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={`mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
                      'Custom Video Inquiry — AI Animation Studio'
                    )}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2.5 text-[13.5px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                  >
                    <Mail className="h-4 w-4" />
                    Email Fatai
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[13.5px] font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-blue-400/50 hover:text-white"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4 text-blue-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Email
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-white/[0.08] pt-6 text-[13.5px] text-slate-400">
              <p className="text-slate-200 font-medium">{STUDIO_INFO.owner} · {STUDIO_INFO.brandName}</p>
              <p className="mt-1 font-editorial italic text-blue-200/90 text-[16px]">
                {STUDIO_INFO.motto}
              </p>
              <p className="mt-1.5 text-[13px] text-slate-500">
                Typical response time within 24 hours · International clients welcome
              </p>
            </div>
          </div>

          {/* Right interactive brief builder */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="reveal rounded-2xl border border-white/[0.09] bg-[#0D1017] p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
              <h3 className="font-display text-xl font-semibold text-white">
                Project Brief Builder
              </h3>
              {reference && (
                <button
                  type="button"
                  onClick={() => setReference('')}
                  className="text-[12.5px] text-blue-300 transition-colors hover:text-white"
                >
                  Ref: {reference} ×
                </button>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-[13.5px] text-red-200"
              >
                {error}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brief-name"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Your Name *
                </label>
                <input
                  id="brief-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="brief-email"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Your Email *
                </label>
                <input
                  id="brief-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@yourbrand.com"
                  className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="brief-brand"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Brand or Product
                </label>
                <input
                  id="brief-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Nova Audio"
                  className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="brief-category"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Video Style
                </label>
                <select
                  id="brief-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                  className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white focus:border-[#3B82F6] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.num}. {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="brief-format"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Format & Length
                </label>
                <select
                  id="brief-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white focus:border-[#3B82F6] focus:outline-none"
                >
                  <option>16:9 Widescreen (30–60s)</option>
                  <option>9:16 Vertical Reels / TikTok (15–45s)</option>
                  <option>16:9 + 9:16 Bundle (30–60s)</option>
                  <option>Extended Story Film (60s–3 min)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="brief-timeline"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Target Delivery
                </label>
                <select
                  id="brief-timeline"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white focus:border-[#3B82F6] focus:outline-none"
                >
                  <option>Rush (3–5 days)</option>
                  <option>Within 7–10 days</option>
                  <option>Within 14 days</option>
                  <option>Flexible timeline</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="brief-reference"
                className="mb-1.5 block text-[13px] font-medium text-slate-300"
              >
                Sample Reference (optional)
              </label>
              <input
                id="brief-reference"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Click Order on any sample above or type a style reference"
                className="w-full rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="brief-notes"
                className="mb-1.5 block text-[13px] font-medium text-slate-300"
              >
                Tell us about your vision
              </label>
              <textarea
                id="brief-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What are you launching, who is your audience, and where will this video run?"
                className="w-full resize-y rounded-lg border border-white/12 bg-[#06070B] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-6 py-3 text-[14.5px] font-semibold text-white whitespace-nowrap shadow-[0_0_28px_rgba(59,130,246,0.38)] transition-all duration-200 hover:bg-[#2563EB] sm:flex-initial"
              >
                <Send className="h-4 w-4" />
                Open Prefilled Email
              </button>

              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-5 py-3 text-[14px] font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-white/25 hover:text-white"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-4 w-4 text-blue-400" />
                    Brief Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Brief
                  </>
                )}
              </button>
            </div>

            {submitted && (
              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-blue-400/35 bg-[#3B82F6]/10 px-4 py-3 text-[13px] text-blue-100">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>
                  Your email draft to <strong>{STUDIO_INFO.email}</strong> is ready. If your
                  mail app did not open automatically, click <strong>Copy Brief</strong> and
                  paste it into an email.
                </span>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
