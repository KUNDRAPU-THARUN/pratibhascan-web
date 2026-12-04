import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PratibhaScanLogo } from '@/components/brand/PratibhaScanLogo';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { BRAND } from '@/lib/constants';
import { Mail, ArrowUpRight } from 'lucide-react';

export function PublicFooter() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalText, setModalText] = useState('');

  const showPolicy = (title: string, text: string) => {
    setModalTitle(title);
    setModalText(text);
    setModalOpen(true);
  };

  return (
    <>
      <footer className="border-t border-[#334155] bg-[#020617] text-[#94A3B8]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <PratibhaScanLogo size="md" tone="dark" showTagline={true} />
              <p className="text-sm text-[#94A3B8] max-w-sm leading-relaxed">
                {BRAND.description}
              </p>
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#334155] bg-[#111827] px-3 py-2 text-xs text-[#94A3B8]">
                <Mail className="h-3.5 w-3.5 text-[#3B82F6]" />
                <span>support@pratibhascan.com</span>
              </div>
            </div>

            {/* Website Navigation */}
            <div className="md:col-span-2 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-white">
                Navigation
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="/#home" className="hover:text-white transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="/#platform" className="hover:text-white transition-colors">
                    Platform
                  </a>
                </li>
                <li>
                  <a href="/#ai-technology" className="hover:text-white transition-colors">
                    AI Technology
                  </a>
                </li>
                <li>
                  <a href="/#sports" className="hover:text-white transition-colors">
                    Sports
                  </a>
                </li>
                <li>
                  <a href="/#how-it-works" className="hover:text-white transition-colors">
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            {/* Platform Links */}
            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-white">
                Platform
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/dashboard/athlete" className="hover:text-white transition-colors">
                    Athlete Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/academy" className="hover:text-white transition-colors">
                    Academy Portal
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/institution" className="hover:text-white transition-colors">
                    Institution Portal
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/pose-detection" className="hover:text-white transition-colors">
                    AI Pose Studio
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1 font-semibold text-[#3B82F6] hover:text-[#60A5FA] transition-colors"
                  >
                    Get Started Free
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal & Policies */}
            <div className="md:col-span-2 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-white">
                Governance
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      showPolicy(
                        'Privacy Policy',
                        'PratibhaScan follows data-minimization principles for athlete profiles and assessment records. Browser-based AI pose detection processes camera frames locally on your device without uploading raw video frames. Minor athlete records require verifiable guardian consent before official assessment verification.'
                      )
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      showPolicy(
                        'Terms and Conditions',
                        'PratibhaScan provides standardized physical assessment tracking and experimental AI movement-analysis tools. Automated pose and repetition measurements are assistive indicators and not medical or clinical diagnoses. Standard safety precautions must be followed during all physical testing.'
                      )
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 border-t border-[#334155]/80 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
            <p>© 2026 PratibhaScan. All rights reserved.</p>
            <p className="text-[#94A3B8]">AI-Powered Talent Assessment</p>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        description={`PratibhaScan Platform Governance — ${BRAND.tagline}`}
        footerActions={
          <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
            Close
          </Button>
        }
      >
        <p className="text-xs sm:text-sm text-navy-700 leading-relaxed">
          {modalText}
        </p>
      </Modal>
    </>
  );
}
