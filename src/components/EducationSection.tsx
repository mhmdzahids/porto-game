import { EDUCATION } from '../data/portfolio';

export function EducationSection() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-14 md:py-16 border-t border-[#2A2A2A] scroll-mt-14"
    >
      <div className="flex flex-col gap-6 sm:gap-8">
        <h2
          id="education-heading"
          className="text-[19px] sm:text-[20px] leading-7 font-semibold tracking-[-0.01em] text-[#F5F5F4]"
        >
          Education
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 flex flex-col gap-6">
            {EDUCATION.map((item, idx) => {
              const isLast = idx === EDUCATION.length - 1;
              return (
                <article
                  key={item.id}
                  className={`flex flex-col gap-1.5 ${
                    isLast ? '' : 'pb-6 border-b border-[#2A2A2A]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                    <h3 className="text-[16px] leading-6 font-medium tracking-[-0.005em] text-[#F5F5F4]">
                      {item.institution}
                    </h3>
                    <span className="font-mono text-[12px] leading-4 text-[#A3A3A3] sm:whitespace-nowrap sm:shrink-0">
                      {item.location}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                    <p className="text-[14px] leading-[22px] text-[#D4D4D4]">
                      {item.program}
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
      </div>
    </section>
  );
}
