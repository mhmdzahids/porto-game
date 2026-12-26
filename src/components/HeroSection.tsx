import { PROFILE } from '../data/portfolio';

export function HeroSection() {
  return (
    <section
      aria-labelledby="intro-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-8 pb-6 sm:pt-10 sm:pb-8 md:pt-12 md:pb-10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
        <div className="flex flex-col gap-1.5">
          <h1
            id="intro-heading"
            className="text-[26px] leading-[32px] sm:text-[28px] sm:leading-[34px] md:text-[36px] md:leading-[42px] font-semibold tracking-[-0.025em] text-[#F5F5F4] [text-wrap:balance]"
          >
            {PROFILE.name}
          </h1>
          <p className="text-[15px] sm:text-[16px] leading-6 font-medium tracking-[-0.005em] text-[#D4D4D4]">
            {PROFILE.role}
          </p>
          <p className="font-mono text-[12px] leading-5 text-[#A3A3A3] pt-0.5">
            {PROFILE.location} <span aria-hidden="true">·</span> {PROFILE.availability}
          </p>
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
  );
}
