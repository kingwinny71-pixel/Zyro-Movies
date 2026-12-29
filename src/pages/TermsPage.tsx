import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Terms of Service"
        description="Review the terms and conditions governing accounts, authorized streaming, and acceptable use on ZYRO MOVIES."
      />
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-2">
        Terms of Service
      </h1>
      <p className="text-xs font-mono text-neutral-400 mb-8">
        Effective Date: [EFFECTIVE DATE] · Operator: [YOUR LEGAL ENTITY NAME]
      </p>

      <div className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 sm:p-8 mb-8 text-xs text-amber-100/90 leading-relaxed">
        <strong>Template Notice:</strong> Replace bracketed placeholders before production launch and obtain independent legal review appropriate for{' '}
        <code className="font-mono text-white">[JURISDICTION]</code>. This page does not constitute legal advice.
      </div>

      <div className="space-y-8 text-sm text-neutral-300 leading-relaxed">
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">1. Acceptance of Terms</h2>
          <p>
            By accessing or using ZYRO MOVIES, you agree to these Terms of Service and our{' '}
            <Link to="/privacy" className="text-white underline hover:text-[#E50914]">Privacy Policy</Link>. If you do not agree, please discontinue use of the service.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">2. Accounts &amp; Security</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>You are responsible for maintaining the confidentiality of your authentication credentials and activity occurring under your account.</li>
            <li>Email verification is required for saving titles to My List, syncing playback progress, and accessing administrator capabilities.</li>
            <li><code className="font-mono text-white">[YOUR LEGAL ENTITY NAME]</code> may suspend accounts that attempt unauthorized access, abuse database quotas, or interfere with the platform.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">3. Authorized Content &amp; Licensing</h2>
          <p>
            ZYRO MOVIES is intended strictly for streaming video content that the platform owns, licenses, or is authorized to distribute (such as open-license works). Users may not redistribute, copy, scrape, or bypass playback or security controls.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">4. Administrator Content Responsibilities</h2>
          <p>
            Authorized administrators who publish catalog entries, posters, backdrops, subtitles, or external HTTPS stream URLs represent that they hold the necessary rights and permissions to distribute those materials.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">5. Service Availability &amp; Changes</h2>
          <p>
            The catalog, features, and availability of third-party video streams may change or be discontinued without notice. Applicable warranty disclaimers, limitation of liability terms, and dispute resolution rules should be customized for{' '}
            <code className="font-mono text-white">[JURISDICTION]</code>.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-2">6. Governing Law &amp; Contact</h2>
          <p>
            Governing Law: <code className="font-mono text-white">[JURISDICTION]</code>
            <br />
            Legal Inquiries: <code className="font-mono text-white">[legal@yourdomain.com]</code>
          </p>
        </section>
      </div>

      <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap gap-5 text-xs text-neutral-400">
        <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
        <Link to="/copyright" className="hover:text-white transition-colors">Copyright &amp; Content Reporting</Link>
        <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
      </div>
    </div>
  );
}
