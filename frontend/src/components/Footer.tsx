import { useState } from 'react';
import { X } from 'lucide-react';
import { EduNovaIcon } from './EduNovaLogo';

type ModalType = 'privacy' | 'terms' | 'contact' | null;

export function Footer() {
  const [modal, setModal] = useState<ModalType>(null);

  return (
    <>
      <footer className="mt-auto border-t border-sky-200/80 bg-white/70 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/75">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-3 text-center sm:flex-row sm:px-6 sm:text-left">
          {/* Left: Copyright & Tagline */}
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 sm:text-sm dark:text-slate-100">
              <EduNovaIcon className="h-5 w-5 shrink-0" />
              <span>© 2026 EDUNOVA AI. All Rights Reserved.</span>
            </div>
            <p className="text-xs font-semibold text-sky-600 dark:text-cyan-400">
              Free Learning. Smarter Research. Brighter Future.
            </p>
          </div>

          {/* Right: Policy & Contact Links */}
          <nav className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-600 dark:text-slate-300">
            <button
              onClick={() => setModal('privacy')}
              className="transition hover:text-sky-600 dark:hover:text-cyan-400"
            >
              Privacy Policy
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              onClick={() => setModal('terms')}
              className="transition hover:text-sky-600 dark:hover:text-cyan-400"
            >
              Terms & Conditions
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              onClick={() => setModal('contact')}
              className="transition hover:text-sky-600 dark:hover:text-cyan-400"
            >
              Contact Us
            </button>
          </nav>
        </div>
      </footer>

      {/* Clean Info Modal for Privacy / Terms / Contact */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setModal(null)}
        >
          <div
            className="hud-panel animate-fade-up relative w-full max-w-md p-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setModal(null)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {modal === 'privacy' && (
              <>
                <h2 className="font-display text-xl font-bold">Privacy Policy</h2>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>
                    EDUNOVA AI respects your privacy. All accounts, quiz progress, uploaded PDFs,
                    and settings are stored locally in your own database — zero third-party ads or
                    paid tracking.
                  </p>
                  <p>
                    Uploaded research papers and textbooks are processed locally and are never sold
                    or shared externally.
                  </p>
                </div>
              </>
            )}

            {modal === 'terms' && (
              <>
                <h2 className="font-display text-xl font-bold">Terms & Conditions</h2>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>
                    EDUNOVA AI is provided as a free educational platform for students, teachers,
                    and researchers.
                  </p>
                  <p>
                    Please upload only study notes, papers, or textbook PDFs you have permission to
                    use. Official textbook links direct you to free government/board portals
                    (NCERT, GSSTB, DIKSHA, CISCE).
                  </p>
                </div>
              </>
            )}

            {modal === 'contact' && (
              <>
                <h2 className="font-display text-xl font-bold">Contact Us</h2>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>Have questions, feedback, or want to add new chapters/questions?</p>
                  <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 font-mono text-xs dark:border-cyan-500/30 dark:bg-slate-900/70">
                    <div>
                      <strong>Platform:</strong> EDUNOVA AI
                    </div>
                    <div className="mt-1">
                      <strong>Email:</strong> support@edunova-ai.local
                    </div>
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => setModal(null)}
              className="launch-btn mt-5 w-full py-2 text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
