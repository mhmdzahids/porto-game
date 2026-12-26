import { EXPERIENCE, SKILL_GROUPS } from '../data/portfolio';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-14 md:py-16 border-t border-[#2A2A2A] scroll-mt-14"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Chronological Experience */}
        <div className="lg:col-span-8 flex flex-col gap-6 sm:gap-8">
          <h2
            id="experience-heading"
            className="text-[19px] sm:text-[20px] leading-7 font-semibold tracking-[-0.01em] text-[#F5F5F4]"
          >
            Experience
          </h2>

          <div className="flex flex-col gap-6">
            {EXPERIENCE.map((item, idx) => {
              const isLast = idx === EXPERIENCE.length - 1;
              return (
                <article
                  key={item.id}
                  className={`flex flex-col gap-1.5 ${
                    isLast ? '' : 'pb-6 border-b border-[#2A2A2A]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                    <h3 className="text-[16px] leading-6 font-medium tracking-[-0.005em] text-[#F5F5F4]">
                      {item.role}
                    </h3>
                    <span className="font-mono text-[12px] leading-4 text-[#A3A3A3] sm:whitespace-nowrap sm:shrink-0">
                      {item.location}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                    <p className="text-[14px] leading-[22px] text-[#D4D4D4]">
                      {item.company}
                    </p>
                    <span className="font-mono text-[12px] leading-4 text-[#D4D4D4] tabular-nums sm:whitespace-nowrap sm:shrink-0">
                      {item.period}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Technical Skills */}
        <div className="lg:col-span-4 flex flex-col gap-6 sm:gap-8 pt-8 border-t border-[#2A2A2A] lg:pt-0 lg:border-t-0">
          <h2 className="text-[19px] sm:text-[20px] leading-7 font-semibold tracking-[-0.01em] text-[#F5F5F4]">
            Technical Skills
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5 sm:gap-6">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category} className="flex flex-col gap-1.5">
                <span className="font-mono text-[12px] leading-4 text-[#A3A3A3]">
                  {group.category}
                </span>
                <p className="text-[15px] sm:text-[16px] leading-[24px] sm:leading-[26px] text-[#F5F5F4]">
                  {group.items}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
