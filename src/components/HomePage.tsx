import React from 'react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers,
  Download,
  Linkedin,
  ShieldCheck,
  Zap,
  Target,
  ChevronRight,
  Layout,
  Cpu,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { Logo } from './Logo.tsx';

interface HomePageProps {
  onStartBuilding: (templateId?: string) => void;
  onOpenAuthModal: (defaultTab?: 'signin' | 'register') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartBuilding,
  onOpenAuthModal,
}) => {
  const { user } = useAuth();

  const templates = [
    {
      id: 'modern',
      name: 'Modern Clean',
      tag: 'Most Popular',
      color: 'from-blue-600 to-indigo-600',
      description: 'Contemporary two-column layout with bold section headings and clear information hierarchy.',
      bestFor: 'Software Engineers, Tech Leads, Product Managers',
    },
    {
      id: 'minimalist',
      name: 'Minimalist ATS',
      tag: 'High ATS Score',
      color: 'from-slate-700 to-slate-900',
      description: 'Streamlined single-column design with pure typography designed for strict enterprise scanner compliance.',
      bestFor: 'Finance, Consulting, Operations, Executive roles',
    },
    {
      id: 'executive',
      name: 'Executive Classic',
      tag: 'Leadership',
      color: 'from-amber-600 to-amber-800',
      description: 'Sophisticated header with refined borders and prominent career milestones summary.',
      bestFor: 'Directors, VPs, Senior Managers, Consultants',
    },
    {
      id: 'tech',
      name: 'Tech Stack Matrix',
      tag: 'Developer Favorite',
      color: 'from-emerald-600 to-teal-700',
      description: 'Categorized technical skill grid with dedicated project repositories and architecture accomplishments.',
      bestFor: 'Full-Stack, DevOps, Data Scientists, Mobile Developers',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors selection:bg-blue-500 selection:text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/50 via-white to-slate-50 dark:from-slate-900/60 dark:via-slate-950 dark:to-slate-950">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-400/15 to-indigo-500/15 dark:from-blue-600/10 dark:to-indigo-600/10 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-6 border border-blue-200 dark:border-blue-800/60 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Powered Career & Resume Builder</span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
            <span className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">ATS Optimized</span>
          </div>

          {/* Main Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.12]">
            Build Resumes That Beat the ATS & Land More Interviews
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            ResumeCraft AI pairs intelligent role-matching, automated skill suggestions, and executive summaries with clean, recruiter-approved formatting to help you stand out.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={() => onStartBuilding()}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              <Sparkles className="w-4 h-4 text-blue-200 group-hover:rotate-12 transition-transform" />
              <span>Launch Resume Builder</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            {!user ? (
              <button
                onClick={() => onOpenAuthModal('register')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm border border-slate-300 dark:border-slate-700 transition-colors shadow-2xs cursor-pointer"
              >
                Create Free Account
              </button>
            ) : (
              <button
                onClick={() => onStartBuilding('modern')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm border border-slate-300 dark:border-slate-700 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4 text-slate-500" />
                <span>My Active Resume</span>
              </button>
            )}
          </div>

          {/* Key Value Metrics */}
          <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-left max-w-4xl mx-auto">
            <div className="p-3.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">100%</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">ATS Machine Readable</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Zero columns or tables that break parsers</div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400">Instant</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">AI Skill Recommendations</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Hard, soft & tool keywords on demand</div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">PDF</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">High-Res Vector Export</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Pixel-crisp true-to-print vector export</div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">1-Click</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">LinkedIn Profile Sync</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Bi-directional career import and export</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Everything You Need to Win High-Paying Job Offers
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Engineered specifically to solve the biggest challenges in modern tech and professional job hunting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/50 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                AI Skill Gap Analysis
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Paste any job specification. Our Gemini AI engine instantly audits your experience, extracting matching technical competencies, tools, and leadership keywords to boost your match rate.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
              <span>Integrated in Skills tab</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/50 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <Layout className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recruiter-Approved ATS Templates
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Designed to satisfy strict Applicant Tracking System parsers (Workday, Greenhouse, Lever). Clean typography, no awkward graphic tables, and customized accent palettes.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <span>Modern, Minimalist, Tech, Executive</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/50 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Crisp PDF Export & Print
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Generate high-definition vector PDFs with real selectable text and clean pagination. Downloads are secured for authenticated users so your drafts remain protected.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <span>Vector PDF Export</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Feature 4 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/50 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <Linkedin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                LinkedIn Profile Integration
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Paste your LinkedIn "About" or summary text to pre-fill your career history in seconds, or export polished resume highlights directly into your LinkedIn profile.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <span>Bi-directional Sync</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Feature 5 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/50 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                AI Bullet Point Enhancer
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Transform passive task descriptions into active, metric-driven achievement bullets with strong action verbs and quantified business impact.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-purple-600 dark:text-purple-400 flex items-center gap-1">
              <span>Metric-driven phrasing</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Feature 6 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/50 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Cloud Version History
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Create and manage dedicated resume versions tailored for each employer. Revert back to earlier drafts at any time with persistent database backup.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <span>Unlimited Versions</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* Template Showcase Section */}
      <section className="py-16 bg-slate-100 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Battle-Tested ATS Templates
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Choose from recruiter-preferred templates engineered for readability and high ATS scoring.
              </p>
            </div>
            <button
              onClick={() => onStartBuilding()}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 self-start md:self-auto cursor-pointer"
            >
              <span>Explore All in Builder</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                {/* Visual Top Header */}
                <div className={`h-24 bg-gradient-to-r ${tpl.color} p-4 flex flex-col justify-between text-white relative`}>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs self-start">
                    {tpl.tag}
                  </span>
                  <div className="font-bold text-sm tracking-tight">{tpl.name}</div>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tpl.description}
                  </p>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Best for: </span>
                    {tpl.bestFor}
                  </div>
                  <button
                    onClick={() => onStartBuilding(tpl.id)}
                    className="w-full py-2 bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Start with this template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="py-16 md:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
          How ResumeCraft AI Works
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto mb-12">
          From a blank page to an interview-ready resume in three simple steps.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {/* Step 1 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center mb-4">
              1
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Input Profile or LinkedIn Sync
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Create an account or start as guest. Enter your background details or import your career history directly from LinkedIn.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center mb-4">
              2
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Target Your Role & Get AI Skills
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Provide your desired job title. Our AI recommends tailored hard skills, tools, and soft competencies that match current job postings.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center mb-4">
              3
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Instant PDF Download & Print
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Preview your resume live on an interactive A4 canvas. Choose an ATS template, customize your accent color, and download your high-res PDF.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-14 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Land Your Next Career-Defining Role?
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Create an ATS-compliant, beautifully formatted resume today with instant AI skill recommendations and zero formatting headaches.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onStartBuilding()}
              className="px-8 py-3.5 bg-white text-blue-700 hover:bg-blue-50 font-bold text-sm rounded-xl shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <span>Build My Resume Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Logo size={22} />
            <span className="font-bold text-slate-800 dark:text-slate-200">ResumeCraft AI</span>
            <span>— Intelligent ATS Resume Builder & Career Suite</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => onStartBuilding()}
              className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
            >
              Resume Builder
            </button>
            {!user ? (
              <button
                onClick={() => onOpenAuthModal('signin')}
                className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
              >
                Sign In
              </button>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
};
