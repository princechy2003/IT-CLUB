import { useState } from 'react';
import { Code2, ExternalLink, Github, Globe, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { DEMO_IMAGES } from '../../utils/demoImages';

/**
 * Full project showcase. The live demo runs inside an iframe so a visitor can
 * use the project without leaving KITC. Some hosts block embedding; the link
 * to open the demo in a new tab always works.
 */
export default function ProjectDetailModal({ project, onClose }) {
  const [reloadKey, setReloadKey] = useState(0);
  const open = Boolean(project);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project?.title || 'Project'}
      description={
        project && [project.team, project.year].filter(Boolean).join(' · ')
      }
      size="xl"
    >
      {project && (
        <div className="space-y-5">
          <img
            src={project.cover_url || DEMO_IMAGES.projects[0]}
            alt={project.title}
            className="max-h-64 w-full rounded-xl border border-white/10 object-cover"
          />

          {project.summary && (
            <p className="text-[15px] font-medium leading-relaxed text-slate-200">{project.summary}</p>
          )}
          {project.description && (
            <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-slate-400">
              {project.description}
            </p>
          )}

          {project.stack?.length > 0 && (
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Tech stack</h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {project.demo_url && (
              <Button href={project.demo_url} icon={Globe} size="sm">
                Open live site
              </Button>
            )}
            {project.repo_url && (
              <Button href={project.repo_url} variant="secondary" icon={Github} size="sm">
                View code
              </Button>
            )}
            {!project.demo_url && !project.repo_url && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[12px] text-slate-500">
                <Code2 size={14} /> No links added yet
              </span>
            )}
          </div>

          {project.demo_url ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Live preview
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    <RefreshCw size={12} /> Reload
                  </button>
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-brand-300 hover:text-brand-200"
                  >
                    <ExternalLink size={12} /> New tab
                  </a>
                </div>
              </div>
              <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-white">
                <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
                  <span className="ml-2 truncate font-mono text-[10px] text-slate-500">
                    {project.demo_url}
                  </span>
                </div>
                <iframe
                  key={reloadKey}
                  title={`${project.title} live preview`}
                  src={project.demo_url}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                  className="h-[340px] w-full bg-white sm:h-[460px]"
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Some sites block being shown inside another page. If the frame stays blank, open the
                live site in a new tab.
              </p>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-[12px] text-slate-500">
              This project has no live demo link yet.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
