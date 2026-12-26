import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { type ProjectItem } from '../data/portfolio';
import { PanoramaViewer } from './PanoramaViewer';
import { ProjectCarousel } from './ProjectCarousel';
import { ProjectVideo } from './ProjectVideo';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  allProjects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
}: ProjectModalProps) {
  const [mediaMode, setMediaMode] = useState<'video' | 'photos'>('video');

  useEffect(() => {
    setMediaMode('video');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

    const currentIndex = allProjects.findIndex((p) => p.id === project.id);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.target instanceof HTMLCanvasElement) return;
      if (event.key === 'ArrowRight' && allProjects.length > 1) {
        const next = allProjects[(currentIndex + 1) % allProjects.length];
        onSelectProject(next);
      } else if (event.key === 'ArrowLeft' && allProjects.length > 1) {
        const prev = allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
        onSelectProject(prev);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, allProjects, onClose, onSelectProject]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#171717]/88 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] bg-[#1F1F1F] border-t sm:border border-[#2A2A2A] rounded-t-[12px] sm:rounded-[2px] overflow-hidden flex flex-col">
        {/* Scrollable Content */}
        <div className="overflow-y-auto overscroll-contain flex-1">
          {/* Artwork Preview */}
          <div className="relative aspect-video w-full bg-[#171717] overflow-hidden">
            {project.video &&
            (!project.carousel || project.carousel.length === 0 || mediaMode === 'video') ? (
              <ProjectVideo
                key={`${project.id}-video`}
                sources={project.video}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                freezeDelayMs={0}
                playOnFocus={false}
                showControls
                fit="contain"
                className="w-full h-full"
              />
            ) : project.panorama ? (
              <PanoramaViewer
                sources={project.panorama}
                alt={project.imageAlt}
                allowVerticalScroll={false}
                autoDrift={false}
                preferHighRes
                initialYaw={-24}
                initialPitch={-2}
                initialFov={68}
                controlsOffsetClass="top-3 sm:top-4"
                controlsPosition="bottom"
                className="w-full h-full"
              />
            ) : project.carousel && project.carousel.length > 0 ? (
              <ProjectCarousel
                key={`${project.id}-carousel`}
                slides={project.carousel}
                fallbackTitle={project.title}
                showControls
                className="w-full h-full"
              />
            ) : (
              <SafeImage
                src={project.imageUrl}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                className="w-full h-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-3 right-3 z-30 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-2 inline-flex items-center justify-center bg-[#171717]/85 text-[#F5F5F4] hover:bg-[#171717] border border-[#2A2A2A] rounded-[2px] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-5 sm:p-6 md:p-8 flex flex-col gap-5">
            <div className="pb-4 border-b border-[#2A2A2A] flex items-baseline justify-between gap-4">
              <h3
                id="project-modal-title"
                className="text-[20px] sm:text-[22px] leading-7 font-semibold tracking-[-0.015em] text-[#F5F5F4]"
              >
                {project.title}
              </h3>

              {project.video && project.carousel && project.carousel.length > 0 && (
                <div className="flex items-center gap-3 shrink-0 font-mono text-[12px]">
                  <button
                    type="button"
                    onClick={() => setMediaMode('video')}
                    className={`min-h-[36px] sm:min-h-0 cursor-pointer underline-offset-4 transition-colors ${
                      mediaMode === 'video'
                        ? 'text-[#F5F5F4] underline'
                        : 'text-[#A3A3A3] hover:text-[#D4D4D4]'
                    }`}
                  >
                    Video
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaMode('photos')}
                    className={`min-h-[36px] sm:min-h-0 cursor-pointer underline-offset-4 transition-colors ${
                      mediaMode === 'photos'
                        ? 'text-[#F5F5F4] underline'
                        : 'text-[#A3A3A3] hover:text-[#D4D4D4]'
                    }`}
                  >
                    {project.carousel.length === 1 ? 'Photo' : 'Photos'}
                  </button>
                </div>
              )}
            </div>

            <p className="text-[14px] leading-[22px] text-[#D4D4D4]">{project.description}</p>

            <ul className="list-disc pl-4 sm:pl-5 flex flex-col gap-2 text-[14px] leading-[22px] text-[#F5F5F4]">
              {project.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>

            <div className="pt-4 border-t border-[#2A2A2A] flex items-center">
              <span className="font-mono text-[12px] leading-4 text-[#A3A3A3]">
                {project.techStack.join(' · ')}
              </span>
            </div>
          </div>
        </div>

        {/* Sticky Gallery Navigation Footer */}
        {allProjects.length > 1 && (
          <div className="px-5 sm:px-6 md:px-8 py-2 sm:py-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3.5 border-t border-[#2A2A2A] bg-[#1A1A1A] flex items-center justify-between gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 max-w-[46%] text-[12px] sm:text-[13px] leading-5 font-mono text-[#A3A3A3] hover:text-[#F5F5F4] transition-colors cursor-pointer min-w-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{prevProject.title}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              className="inline-flex items-center justify-end gap-1.5 min-h-[44px] sm:min-h-0 max-w-[46%] text-[12px] sm:text-[13px] leading-5 font-mono text-[#A3A3A3] hover:text-[#F5F5F4] transition-colors cursor-pointer min-w-0"
            >
              <span className="truncate">{nextProject.title}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
