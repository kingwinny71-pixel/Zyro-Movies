import { CheckCircle2, Copy, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

const COPYRIGHT_EMAIL = 'dmca@yourdomain.com';

export function CopyrightPage() {
  const [claimantName, setClaimantName] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [workTitle, setWorkTitle] = useState('');
  const [contentUrl, setContentUrl] = useState('');
  const [statement, setStatement] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePrepare = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!claimantName.trim() || !workTitle.trim()) {
      setError('Please provide your full name and the title of the copyrighted work.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claimantEmail.trim())) {
      setError('Please enter a valid contact email address.');
      return;
    }
    const cleanUrl = contentUrl.trim();
    if (cleanUrl && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://')) {
      setError('Please enter a valid http:// or https:// URL for the reported content.');
      return;
    }
    if (statement.trim().length < 20) {
      setError('Please include a clear description of the ownership claim and requested action.');
      return;
    }

    const formatted = [
      'COPYRIGHT / CONTENT TAKEDOWN REPORT — ZYRO MOVIES',
      `Claimant: ${claimantName.trim()} <${claimantEmail.trim()}>`,
      `Copyrighted Work: ${workTitle.trim()}`,
      `Reported URL: ${cleanUrl || 'Not specified'}`,
      '',
      'Statement:',
      statement.trim(),
    ].join('\n');

    setNoticeText(formatted);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!noticeText) return;
    try {
      await navigator.clipboard.writeText(noticeText);
      setCopied(true);
    } catch {
      setError('Could not copy automatically. Please select the text below.');
    }
  };

  const mailtoHref = noticeText
    ? `mailto:${COPYRIGHT_EMAIL}?subject=${encodeURIComponent(`[Copyright Report] ${workTitle.trim()}`)}&body=${encodeURIComponent(noticeText)}`
    : `mailto:${COPYRIGHT_EMAIL}`;

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Copyright & Content Reporting"
        description="Report unauthorized content, intellectual property concerns, or licensing errors on ZYRO MOVIES."
      />
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-2">
        Copyright &amp; Content Reporting
      </h1>
      <p className="text-sm text-neutral-400 mb-8 max-w-2xl">
        ZYRO MOVIES permits only authorized, open-license, or platform-owned streams. Use the guidance below to notify the designated rights contact if you believe content infringes your rights.
      </p>

      <div className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 sm:p-8 mb-8 text-xs text-amber-100/90 leading-relaxed">
        <strong>Template Notice:</strong> Designate your actual copyright agent and update{' '}
        <code className="font-mono text-white">[dmca@yourdomain.com]</code>,{' '}
        <code className="font-mono text-white">[DESIGNATED AGENT NAME]</code>, and{' '}
        <code className="font-mono text-white">[BUSINESS MAILING ADDRESS]</code> in compliance with applicable copyright laws before launch.
      </div>

      <section className="space-y-3 text-sm text-neutral-300 leading-relaxed mb-10">
        <h2 className="font-display text-2xl font-bold text-white">Designated Agent Details</h2>
        <p className="font-mono text-xs text-neutral-200 bg-[#151515] border border-white/[0.08] rounded-lg p-4 leading-relaxed">
          Agent: [DESIGNATED AGENT NAME] / [YOUR LEGAL ENTITY NAME]
          <br />
          Email: [dmca@yourdomain.com]
          <br />
          Mailing Address: [BUSINESS MAILING ADDRESS]
        </p>
      </section>

      <form
        onSubmit={handlePrepare}
        className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-5"
        noValidate
      >
        <h2 className="font-display text-2xl font-bold text-white">Draft a Content Report</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cr-name" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Full Name / Authorized Representative
            </label>
            <input
              id="cr-name"
              type="text"
              maxLength={120}
              value={claimantName}
              onChange={(e) => setClaimantName(e.target.value)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cr-email" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Contact Email
            </label>
            <input
              id="cr-email"
              type="email"
              maxLength={254}
              value={claimantEmail}
              onChange={(e) => setClaimantEmail(e.target.value)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cr-title" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Title of Copyrighted Work
            </label>
            <input
              id="cr-title"
              type="text"
              maxLength={160}
              value={workTitle}
              onChange={(e) => setWorkTitle(e.target.value)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cr-url" className="block text-xs font-medium text-neutral-300 mb-1.5">
              URL of Reported Material
            </label>
            <input
              id="cr-url"
              type="url"
              maxLength={1000}
              placeholder="https://..."
              value={contentUrl}
              onChange={(e) => setContentUrl(e.target.value)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cr-statement" className="block text-xs font-medium text-neutral-300 mb-1.5">
            Ownership &amp; Takedown Statement
          </label>
          <textarea
            id="cr-statement"
            rows={5}
            maxLength={2000}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Identify your ownership rights, why the stream or asset appears unauthorized, and your contact details..."
            className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none resize-y"
          />
        </div>

        {error ? (
          <p className="text-xs text-red-200 bg-[#E50914]/15 border border-[#E50914]/40 rounded-md px-3 py-2">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors"
        >
          Prepare Copyright Notice
        </button>

        {noticeText ? (
          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <p className="text-xs text-neutral-300">
              No backend ticket relay is connected yet. Send this drafted notice via your email client to{' '}
              <code className="font-mono text-white">[{COPYRIGHT_EMAIL}]</code>:
            </p>
            <pre className="bg-[#0D0D0D] border border-white/[0.08] rounded-lg p-3 text-xs font-mono text-neutral-200 whitespace-pre-wrap break-words">
              {noticeText}
            </pre>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 bg-white text-[#101010] hover:bg-neutral-200 text-xs font-semibold px-4 py-2 rounded-md transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Open Email Client
              </a>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Notice'}
              </button>
            </div>
          </div>
        ) : null}
      </form>

      <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap gap-5 text-xs text-neutral-400">
        <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
        <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
        <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
      </div>
    </div>
  );
}
