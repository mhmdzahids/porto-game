import { useEffect } from 'react';
import { Download, FileText, Printer, X } from 'lucide-react';
import {
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  buildHtmlCv,
  buildPlainTextCv,
  triggerFileDownload,
} from '../data/portfolio';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

export function CvModal({ open, onClose }: CvModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadHtml = () => {
    triggerFileDownload(
      'Zahid_Setiansyah_CV.html',
      buildHtmlCv(),
      'text/html;charset=utf-8',
    );
  };

  const handleDownloadTxt = () => {
    triggerFileDownload(
      'Zahid_Setiansyah_CV.txt',
      buildPlainTextCv(),
      'text/plain;charset=utf-8',
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#171717]/88 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] bg-[#1F1F1F] border-t sm:border border-[#2A2A2A] rounded-t-[12px] sm:rounded-[2px] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-[#2A2A2A] shrink-0">
          <div className="min-w-0">
            <span className="font-mono text-[12px] leading-4 text-[#A3A3A3]">
              Curriculum Vitae
            </span>
            <h3
              id="cv-modal-title"
              className="text-[19px] sm:text-[20px] leading-7 font-semibold tracking-[-0.01em] text-[#F5F5F4] mt-0.5"
            >
              {PROFILE.name}
            </h3>
            <p className="font-mono text-[12px] leading-5 text-[#D4D4D4] mt-1 break-words">
              {PROFILE.role} <span aria-hidden="true">·</span> {PROFILE.location}{' '}
              <span aria-hidden="true">·</span> {PROFILE.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CV preview"
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-2 inline-flex items-center justify-center text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] hover:border-[#404040] rounded-[2px] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Summary */}
        <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain flex-1 flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <h4 className="font-mono text-[12px] leading-4 text-[#A3A3A3] border-b border-[#2A2A2A] pb-2">
              Experience
            </h4>
            {EXPERIENCE.map((item) => (
              <div key={item.id} className="flex flex-col gap-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <span className="text-[15px] font-medium text-[#F5F5F4]">
                    {item.role} — {item.company}
                  </span>
                  <span className="font-mono text-[12px] text-[#A3A3A3] tabular-nums sm:whitespace-nowrap sm:shrink-0">
                    {item.period}
                  </span>
                </div>
                <p className="text-[13px] leading-5 text-[#D4D4D4]">{item.highlights[0]}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-mono text-[12px] leading-4 text-[#A3A3A3] border-b border-[#2A2A2A] pb-2">
              Education
            </h4>
            {EDUCATION.map((item) => (
              <div key={item.id} className="flex flex-col gap-0.5">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <span className="text-[14px] font-medium text-[#F5F5F4]">
                    {item.institution} <span className="text-[#A3A3A3] font-normal">· {item.location}</span>
                  </span>
                  <span className="font-mono text-[12px] text-[#A3A3A3] tabular-nums sm:whitespace-nowrap sm:shrink-0">
                    {item.period}
                  </span>
                </div>
                <p className="text-[13px] leading-5 text-[#D4D4D4]">{item.program}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="font-mono text-[12px] leading-4 text-[#A3A3A3] border-b border-[#2A2A2A] pb-2">
              Selected Projects
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROJECTS.map((project) => (
                <div key={project.id} className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-medium text-[#F5F5F4]">
                    {project.index}. {project.title}
                  </span>
                  <span className="font-mono text-[12px] text-[#A3A3A3]">
                    {project.techStack.join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-mono text-[12px] leading-4 text-[#A3A3A3] border-b border-[#2A2A2A] pb-2">
              Technical Skills
            </h4>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#D4D4D4]">
              {SKILL_GROUPS.map((group) => (
                <span key={group.category}>
                  <span className="text-[#A3A3A3]">{group.category}:</span>{' '}
                  <span className="text-[#F5F5F4]">{group.items}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6 border-t border-[#2A2A2A] grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2.5 sm:gap-3 bg-[#1A1A1A] shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2 text-[13px] font-medium text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] hover:border-[#404040] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2 text-[13px] font-medium text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] hover:border-[#404040] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Download TXT</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2 text-[13px] font-medium bg-[#F5F5F4] text-[#171717] hover:bg-[#D4D4D4] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Download CV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
