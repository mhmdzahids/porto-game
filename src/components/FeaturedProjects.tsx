import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { type ProjectItem } from '../data/portfolio';
import { PanoramaViewer } from './PanoramaViewer';
import { ProjectCarousel } from './ProjectCarousel';
import { ProjectVideo } from './ProjectVideo';
import { SafeImage } from './SafeImage';

interface FeaturedProjectsProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

export function FeaturedProjects({ projects, onSelectProject }: FeaturedProjectsProps) {
  const [slideIndices, setSlideIndices] = useState<Record<string, number>>({});

  const getSlideIndex = (projectId: string) => slideIndices[projectId] ?? 0;

  const setSlideIndex = (projectId: string, nextIndex: number, total: number) => {
    const normalized = ((nextIndex % total) + total) % total;
    setSlideIndices((prev) => ({ ...prev, [projectId]: normalized }));
  };

  return (
    <section id="projects" aria-label="Featured Projects" className="w-full scroll-mt-14">
      {projects.map((project, idx) => {
        const isFirst = idx === 0;
        const isPanorama = Boolean(project.panorama);
        const hasVideo = Boolean(project.video);
        const slides = project.carousel;
        const hasCarousel = Boolean(slides && slides.length > 0);
        const activeSlide = getSlideIndex(project.id);

        return (
          <article
            key={project.id}
            className={`group relative w-full ${
              hasVideo
                ? 'min-h-[380px] sm:min-h-[540px] md:min-h-[700px]'
                : 'min-h-[440px] sm:min-h-[540px] md:min-h-[700px]'
            } flex items-end overflow-hidden ${
              isFirst ? '' : '-mt-6 sm:-mt-12 md:-mt-20'
            }`}
          >
            {/* Full-Width Project Visual: Video, 360° Panorama, Auto-Sliding Carousel, or Static Render */}
            {project.video ? (
              <div className="absolute inset-0 w-full h-full">
                <ProjectVideo
                  sources={project.video}
                  alt={project.imageAlt}
                  fallbackTitle={project.title}
                  freezeDelayMs={1500}
                  playOnFocus
                  seamFade
                  fit="cover"
                  objectPosition={project.mediaPosition}
                  className="w-full h-full"
                />
              </div>
            ) : project.panorama ? (
              <div className="absolute inset-0 w-full h-full">
                <PanoramaViewer
                  sources={project.panorama}
                  alt={project.imageAlt}
                  allowVerticalScroll
                  autoDrift
                  seamFade
                  showControls={false}
                  showHint={false}
                  showFocusGuide
                  initialYaw={-24}
                  initialPitch={-2}
                  initialFov={72}
                  className="w-full h-full"
                />
              </div>
            ) : hasCarousel && slides ? (
              <div className="absolute inset-0 w-full h-full">
                <ProjectCarousel
                  slides={slides}
                  fallbackTitle={project.title}
                  activeIndex={activeSlide}
                  onActiveIndexChange={(next) =>
                    setSlideIndex(project.id, next, slides.length)
                  }
                  seamFade
                  className="w-full h-full"
                />
              </div>
            ) : (
              <SafeImage
                src={project.imageUrl}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                className="image-seam-fade absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out md:group-hover:scale-[1.02]"
              />
            )}

            {/* Top Gradient Blend from Previous Project */}
            {!isFirst && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 ${
                  hasVideo
                    ? 'h-16 sm:h-20 md:h-28 bg-gradient-to-b from-[#171717] via-[#171717]/45 to-transparent'
                    : 'h-20 sm:h-28 md:h-40 bg-gradient-to-b from-[#171717] via-[#171717]/60 to-transparent'
                }`}
              />
            )}

            {/* Soft Bottom Blur Strip for Seamless Canvas Transition */}
            {!isPanorama && !hasCarousel && !hasVideo && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-32 md:h-44 overflow-hidden"
              >
                <SafeImage
                  src={project.imageUrl}
                  alt=""
                  decorative
                  className="w-full h-full object-cover object-bottom blur-md scale-105 opacity-45"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/85 to-transparent" />
              </div>
            )}

            {/* Subtle Readability Scrim Behind Overlaid Text */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 ${
                hasVideo
                  ? 'h-56 sm:h-60 md:h-64 bg-gradient-to-t from-[#171717] from-20% via-[#171717]/75 via-55% to-transparent'
                  : 'h-72 sm:h-80 md:h-96 bg-gradient-to-t from-[#171717] from-30% via-[#171717]/90 via-65% to-transparent'
              }`}
            />

            {/* Project Overlay Info (pointer-events-none on wrapper so panorama/carousel stays interactive) */}
            <div
              className={`pointer-events-none relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-24 ${
                hasVideo
                  ? 'pb-8 sm:pb-10 md:pb-14'
                  : isFirst
                    ? 'pb-12 sm:pb-16 md:pb-24'
                    : 'pb-10 sm:pb-14 md:pb-20'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="max-w-2xl flex flex-col gap-2.5 sm:gap-3">
                  <h2 className="text-[22px] leading-[28px] sm:text-[24px] sm:leading-[30px] md:text-[32px] md:leading-[38px] font-semibold tracking-[-0.02em] text-[#F5F5F4] [text-wrap:balance]">
                    {project.title}
                  </h2>
                  <p className="text-[15px] leading-[24px] sm:text-[16px] sm:leading-[26px] text-[#D4D4D4]">
                    {project.summary}
                  </p>
                  <div className="pt-0.5 sm:pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="pointer-events-auto inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-[14px] leading-5 font-medium text-[#F5F5F4] hover:text-[#D4D4D4] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View Project Details</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {/* Minimal Slide Indicators */}
                {!hasVideo && hasCarousel && slides && slides.length > 1 && (
                  <div className="pointer-events-auto flex items-center self-start sm:self-end shrink-0">
                    <div
                      role="tablist"
                      aria-label={`${project.title} slides`}
                      className="flex items-center gap-1.5"
                    >
                      {slides.map((_, sIdx) => {
                        const isActive = sIdx === activeSlide;
                        return (
                          <button
                            key={sIdx}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-label={`View slide ${sIdx + 1} of ${slides.length}`}
                            onClick={() => setSlideIndex(project.id, sIdx, slides.length)}
                            className="py-3 px-0.5 cursor-pointer flex items-center"
                          >
                            <span
                              className={`block h-[2px] transition-all duration-300 ${
                                isActive
                                  ? 'w-7 bg-[#F5F5F4]'
                                  : 'w-3.5 bg-[#A3A3A3]/55 hover:bg-[#D4D4D4]'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
