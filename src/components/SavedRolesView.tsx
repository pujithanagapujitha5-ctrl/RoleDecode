import { ArrowRight, Trash2 } from 'lucide-react';
import type { SavedAnalysis } from '../types/analysis';

interface SavedRolesViewProps {
  items: SavedAnalysis[];
  activeId: string | null;
  onSelect: (item: SavedAnalysis) => void;
  onDelete: (id: string) => void;
  onStartNew: () => void;
}

export function SavedRolesView({
  items,
  activeId,
  onSelect,
  onDelete,
  onStartNew,
}: SavedRolesViewProps) {
  if (items.length === 0) {
    return (
      <section
        aria-labelledby="saved-empty-heading"
        className="rounded-xl border border-slate-200 bg-white p-8 sm:p-12 text-center"
      >
        <h2
          id="saved-empty-heading"
          className="font-display text-2xl font-semibold text-slate-900"
        >
          No saved role roadmaps yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          When you analyze a job or internship description, your simplified breakdown and learning checklist progress are saved here automatically.
        </p>
        <button
          type="button"
          onClick={onStartNew}
          className="mt-6 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Analyze a Description
        </button>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="saved-roles-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-medium text-slate-500">Saved locally in your browser</p>
          <h2
            id="saved-roles-heading"
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
          >
            Saved Role Roadmaps
          </h2>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Analyze Another Role
        </button>
      </div>

      <div className="divide-y divide-slate-200">
        {items.map((item) => {
          const total = item.analysis.learningChecklist.length;
          const completed = item.completedStepIds.length;
          const isCurrent = item.id === activeId;
          const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });

          return (
            <div
              key={item.id}
              className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 hover:bg-slate-50/50 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span>{item.analysis.companyOrContext}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formattedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    {completed}/{total} checklist steps done
                  </span>
                  {isCurrent && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-blue-700">Currently open</span>
                    </>
                  )}
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 truncate">
                  {item.analysis.roleTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                  {item.analysis.simpleSummary}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Open Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Delete ${item.analysis.roleTitle}`}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
