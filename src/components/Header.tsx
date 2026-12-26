import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

const NAV_ITEMS = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const;

export function Header() {
  const [activeId, setActiveId] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };

    const handleResize = () => {
      if (window.innerWidth >= 640) setMobileMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#171717]/95 backdrop-blur-sm border-b border-[#2A2A2A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 h-14 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          onClick={() => {
            setActiveId('');
            setMobileMenuOpen(false);
          }}
          className="inline-flex items-center min-h-[44px] sm:min-h-0 text-[14px] leading-5 font-medium text-[#F5F5F4] hover:text-[#D4D4D4] transition-colors whitespace-nowrap shrink-0"
        >
          {PROFILE.name}
        </a>

        {/* Desktop & Tablet Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex items-center gap-6 md:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`text-[14px] leading-5 font-medium whitespace-nowrap shrink-0 transition-colors underline-offset-4 ${
                  isActive
                    ? 'text-[#F5F5F4] underline decoration-[#F5F5F4]/60'
                    : 'text-[#D4D4D4] hover:text-[#F5F5F4] hover:underline decoration-[#F5F5F4]/30'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Mobile Menu Toggle (>= 44x44 touch target) */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="sm:hidden -mr-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#D4D4D4] hover:text-[#F5F5F4] transition-colors cursor-pointer shrink-0"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="sm:hidden border-t border-[#2A2A2A] bg-[#171717] px-4 py-2"
        >
          <div className="flex flex-col divide-y divide-[#2A2A2A]/70">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[48px] flex items-center justify-between text-[15px] leading-5 font-medium transition-colors ${
                    isActive ? 'text-[#F5F5F4]' : 'text-[#D4D4D4] hover:text-[#F5F5F4]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="font-mono text-[11px] text-[#A3A3A3]">Current</span>
                  )}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
