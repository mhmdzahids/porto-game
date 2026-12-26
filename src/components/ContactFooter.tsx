import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = PROFILE.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-14 md:py-16 border-t border-[#2A2A2A] scroll-mt-14"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 min-w-0">
            <h2
              id="contact-heading"
              className="text-[19px] sm:text-[20px] leading-7 font-semibold tracking-[-0.01em] text-[#F5F5F4]"
            >
              Contact
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[15px] sm:text-[16px] leading-[26px] text-[#D4D4D4] hover:text-[#F5F5F4] underline underline-offset-4 transition-colors break-all sm:break-normal"
              >
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copied ? 'Email copied to clipboard' : 'Copy email address'}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3.5 py-2 sm:px-2.5 sm:py-1 text-[12px] leading-4 font-mono text-[#A3A3A3] hover:text-[#F5F5F4] border border-[#2A2A2A] hover:border-[#404040] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-6">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[14px] leading-5 font-medium text-[#D4D4D4] hover:text-[#F5F5F4] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[14px] leading-5 font-medium text-[#D4D4D4] hover:text-[#F5F5F4] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              LinkedIn
            </a>
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[14px] leading-5 font-medium text-[#F5F5F4] hover:text-[#D4D4D4] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Download CV
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#2A2A2A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="font-mono text-[12px] leading-4 text-[#A3A3A3]">
            © {PROFILE.year} {PROFILE.name}
          </p>
          <p className="font-mono text-[12px] leading-4 text-[#A3A3A3]">{PROFILE.role}</p>
        </div>
      </footer>
    </>
  );
}
