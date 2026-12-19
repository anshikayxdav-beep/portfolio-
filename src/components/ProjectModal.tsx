import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ProjectItem } from '../utils/portfolioData';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1115]/70 p-4 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="animate-modal-enter relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E2E4E8] bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#52555C]">
              {project.category} <span aria-hidden="true">·</span> {project.year}{' '}
              <span aria-hidden="true">·</span> {project.role}
            </p>
            <h3
              id="project-modal-title"
              className="font-display text-2xl font-semibold tracking-tight text-[#111214] sm:text-3xl"
            >
              {project.title}
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close project details"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E4E8] bg-[#F7F7F5] text-[#111214] transition-colors hover:bg-[#E2E4E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6">
          <ProjectVisual visualType={project.visualType} />
        </div>

        <p className="mt-6 text-base leading-relaxed text-[#374151]">{project.summary}</p>

        <div className="mt-6 border-t border-[#E2E4E8] pt-6">
          <h4 className="font-display text-sm font-semibold text-[#111214]">
            Contributions &amp; Focus
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#52555C]">
            {project.details.map((detail) => (
              <li key={detail} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 grid gap-6 border-t border-[#E2E4E8] pt-6 sm:grid-cols-2">
          <div>
            <h4 className="font-display text-sm font-semibold text-[#111214]">Tools &amp; Stack</h4>
            <p className="mt-2 text-sm text-[#52555C]">{project.tools.join(' · ')}</p>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold text-[#111214]">Outcome</h4>
            <p className="mt-2 text-sm leading-relaxed text-[#52555C]">{project.outcome}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
