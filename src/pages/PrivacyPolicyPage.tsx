import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Privacy Policy"
        description="Read how ZYRO MOVIES collects, uses, stores, and protects account, watchlist, and playback data."
      />
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-2">
        Privacy Policy
      </h1>
      <p className="text-xs font-mono text-neutral-400 mb-8">
        Effective Date: [EFFECTIVE DATE] · Operator: [YOUR LEGAL ENTITY NAME]
      </p>

      <div className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 sm:p-8 mb-8 text-xs text-amber-100/90 leading-relaxed">
        <strong>Template Notice:</strong> Replace bracketed placeholders (such as{' '}
        <code className="font-mono text-white">[YOUR LEGAL ENTITY NAME]</code> and{' '}
        <code className="font-mono text-white">[privacy@yourdomain.com]</code>) and have qualified legal counsel review this policy before public launch.
      </div>

      <div className="space-y-8 text-sm text-neutral-300 leading-relaxed">
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">1. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-white">Account Information:</strong> Name, email address, profile photo URL, and unique user identifier provided when signing in with Google or Email/Password via Firebase Authentication.
            </li>
            <li>
              <strong className="text-white">Usage &amp; Playback Data:</strong> Movies saved to My List, watch progress timestamps, completion status, and playback preferences (such as preferred streaming quality and trailer autoplay).
            </li>
            <li>
              <strong className="text-white">Technical Information:</strong> Standard hosting and browser request data processed by our hosting infrastructure for security, reliability, and diagnostics.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">2. How We Use Information</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Authenticate your account and protect access to your personal dashboard.</li>
            <li>Synchronize My List and Continue Watching progress across your devices.</li>
            <li>Display and manage the streaming catalog and enforce administrator permissions.</li>
            <li>Respond to support inquiries, security issues, and copyright notices.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">3. Data Storage &amp; Access Controls</h2>
          <p>
            Account profiles, watchlists, and watch history are stored in Google Cloud Firestore and protected by server-side Security Rules so users can only access their own private records. Authorized administrators can manage catalog metadata and view account directory entries strictly for service operation.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">4. Third-Party Services</h2>
          <p>
            ZYRO MOVIES uses Firebase Authentication, Cloud Firestore, Firebase Storage (when enabled), Firebase Hosting, and Google Fonts. Video streams loaded by administrators may be delivered from external authorized HTTPS hosts, which may receive standard HTTP request information (such as IP address and browser agent) when playback begins.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">5. Retention &amp; Your Choices</h2>
          <p>
            You may remove items from your Watch History and My List at any time in your Account Dashboard. To request deletion or export of your account data, contact{' '}
            <code className="font-mono text-white">[privacy@yourdomain.com]</code>. Applicable regional privacy rights (e.g., GDPR, CCPA/CPRA, or local equivalents) should be specified here for your operating jurisdiction:{' '}
            <code className="font-mono text-white">[JURISDICTION]</code>.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">6. Contact for Privacy Requests</h2>
          <p>
            Privacy Contact: <code className="font-mono text-white">[YOUR LEGAL ENTITY NAME]</code>
            <br />
            Email: <code className="font-mono text-white">[privacy@yourdomain.com]</code>
            <br />
            Mailing Address: <code className="font-mono text-white">[BUSINESS MAILING ADDRESS]</code>
          </p>
        </section>
      </div>

      <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap gap-5 text-xs text-neutral-400">
        <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
        <Link to="/copyright" className="hover:text-white transition-colors">Copyright &amp; Content Reporting</Link>
        <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
      </div>
    </div>
  );
}
