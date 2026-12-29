import { Database, Shield, Terminal, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function SetupGuidePage() {
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Setup & Deployment Guide"
        description="Firebase Hosting, security rules, and production deployment checklist for ZYRO MOVIES."
        noIndex
      />
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-2">
        Setup & Deployment Guide
      </h1>
      <p className="text-sm text-neutral-400 mb-10">
        Reference guide for configuring Firebase services, running ZYRO MOVIES locally, and deploying to production.
      </p>

      <div className="space-y-8">
        <section className="bg-[#151515] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <Database className="w-5 h-5 text-[#E50914]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white">1. Firebase Services</h2>
          </div>
          <ul className="space-y-2 text-sm text-neutral-300 leading-relaxed list-disc pl-5">
            <li>Cloud Firestore and Google Sign-In are provisioned via <code className="font-mono text-xs text-white">firebase-applet-config.json</code>.</li>
            <li>Firestore collections: <code className="font-mono text-xs text-white">users/</code>, <code className="font-mono text-xs text-white">movies/</code>, <code className="font-mono text-xs text-white">categories/</code>, <code className="font-mono text-xs text-white">watchlists/</code>, <code className="font-mono text-xs text-white">watchHistory/</code>, and <code className="font-mono text-xs text-white">admins/</code>.</li>
            <li>Optional: To enable Email/Password login in addition to Google Sign-In, open Firebase Console → Authentication → Sign-in method and enable <strong>Email/Password</strong>.</li>
            <li>Optional: To upload poster and backdrop images directly from Admin Studio, enable <strong>Firebase Storage</strong> in the Firebase Console and configure authenticated admin write rules.</li>
          </ul>
        </section>

        <section className="bg-[#151515] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <Shield className="w-5 h-5 text-[#E50914]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white">2. Security Rules & Admin Access</h2>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed mb-3">
            All authorization is enforced in <code className="font-mono text-xs text-white">firestore.rules</code>:
          </p>
          <ul className="space-y-2 text-sm text-neutral-300 leading-relaxed list-disc pl-5">
            <li>Users can only read and modify their own profile, watchlist, and watch history.</li>
            <li>Only verified administrators (the bootstrap admin email or UIDs stored in <code className="font-mono text-xs text-white">/admins</code>) can create, edit, or delete movies and categories.</li>
            <li>All string sizes, ID formats, URL schemes, and server timestamps are strictly validated.</li>
          </ul>
          <p className="text-xs text-neutral-400 mt-4">
            Before launching publicly, review and test <code className="font-mono text-neutral-200">firestore.rules</code> against your exact production requirements in the Firebase Console Rules Playground.
          </p>
        </section>

        <section className="bg-[#151515] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <Terminal className="w-5 h-5 text-[#E50914]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white">3. Run Locally</h2>
          </div>
          <pre className="bg-[#0D0D0D] border border-white/[0.08] rounded-lg p-4 text-xs font-mono text-neutral-200 overflow-x-auto leading-relaxed">
{`npm install
npm run dev      # Starts Vite dev server on port 3000
npm run lint     # Type-checks TypeScript
npm run build    # Produces optimized production bundle in dist/`}
          </pre>
        </section>

        <section className="bg-[#151515] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <UploadCloud className="w-5 h-5 text-[#E50914]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white">4. Deploy to Firebase Hosting</h2>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed mb-3">
            <code className="font-mono text-xs text-white">firebase.json</code> and{' '}
            <code className="font-mono text-xs text-white">.firebaserc</code> are configured with SPA routing, HTTP security headers, and asset caching. See <code className="font-mono text-xs text-white">DEPLOYMENT.md</code> for custom domain and App Check instructions.
          </p>
          <pre className="bg-[#0D0D0D] border border-white/[0.08] rounded-lg p-4 text-xs font-mono text-neutral-200 overflow-x-auto leading-relaxed">
{`npm run lint && npm run build
npx eslint firestore.rules
firebase deploy --only firestore:rules
firebase deploy --only hosting`}
          </pre>
        </section>
      </div>

      <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-5 text-xs text-neutral-400">
        <Link to="/" className="text-neutral-200 hover:text-white transition-colors">
          ← Back to ZYRO MOVIES
        </Link>
        <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
        <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
        <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
        <Link to="/copyright" className="hover:text-white transition-colors">Copyright &amp; DMCA</Link>
      </div>
    </div>
  );
}
