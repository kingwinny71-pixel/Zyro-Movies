import { CheckCircle2, Copy, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

const SUPPORT_EMAIL = 'support@yourdomain.com';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (!cleanName || cleanName.length > 80) {
      setError('Please enter your name (up to 80 characters).');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanMsg.length < 10 || cleanMsg.length > 2000) {
      setError('Please enter a message between 10 and 2,000 characters.');
      return;
    }

    const formatted = [
      `ZYRO MOVIES Inquiry`,
      `Topic: ${topic}`,
      `From: ${cleanName} <${cleanEmail}>`,
      '',
      cleanMsg,
    ].join('\n');

    setPrepared(formatted);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(prepared);
      setCopied(true);
    } catch {
      setError('Clipboard access was blocked. Please select and copy the message below manually.');
    }
  };

  const mailtoHref = prepared
    ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[ZYRO MOVIES] ${topic}`)}&body=${encodeURIComponent(prepared)}`
    : `mailto:${SUPPORT_EMAIL}`;

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Contact Us"
        description="Reach the ZYRO MOVIES team for account help, technical feedback, or authorized licensing inquiries."
      />
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-2">
        Contact ZYRO MOVIES
      </h1>
      <p className="text-sm text-neutral-400 mb-8 max-w-2xl">
        Questions about your account, playback issues, or content licensing? Prepare your message below and send it to our configured support email address.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-5"
          noValidate
        >
          <div>
            <label htmlFor="contact-name" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            >
              <option value="General Support">General Support</option>
              <option value="Account & Sign-In">Account &amp; Sign-In</option>
              <option value="Playback Issue">Playback Issue</option>
              <option value="Licensing & Partnerships">Licensing &amp; Partnerships</option>
              <option value="Privacy Request">Privacy Request</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can help..."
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
            Prepare Message
          </button>

          {prepared ? (
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <p className="text-xs text-neutral-300 leading-relaxed">
                This static deployment prepares your message locally (no backend email relay is connected yet). Copy the summary below or open your email client to send it to{' '}
                <code className="font-mono text-white">[{SUPPORT_EMAIL}]</code>.
              </p>
              <pre className="bg-[#0D0D0D] border border-white/[0.08] rounded-lg p-3 text-xs font-mono text-neutral-200 whitespace-pre-wrap break-words">
                {prepared}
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
                  {copied ? 'Copied' : 'Copy Message'}
                </button>
              </div>
            </div>
          ) : null}
        </form>

        <aside className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 space-y-4 text-xs text-neutral-300 leading-relaxed">
          <div>
            <h2 className="font-display text-xl font-bold text-white mb-1">Editable Contacts</h2>
            <p className="text-neutral-400">Replace these placeholders with your live addresses before launch:</p>
          </div>
          <div className="space-y-2 font-mono text-[11px] text-neutral-200">
            <p>Support: [support@yourdomain.com]</p>
            <p>Privacy: [privacy@yourdomain.com]</p>
            <p>Copyright: [dmca@yourdomain.com]</p>
            <p>Entity: [YOUR LEGAL ENTITY NAME]</p>
          </div>
          <div className="pt-3 border-t border-white/[0.08]">
            <p className="text-neutral-400 mb-2">Need to report unauthorized media?</p>
            <Link to="/copyright" className="text-[#E50914] hover:underline font-medium">
              Go to Copyright &amp; Content Reporting →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
