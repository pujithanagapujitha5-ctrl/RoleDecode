import { useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, RefreshCw } from 'lucide-react';
import type { StudyDay } from '../types/analysis';

interface Roadmap30DayViewProps {
  roleTitle: string;
  days?: StudyDay[];
  completedDays: number[];
  isLoading: boolean;
  error: string | null;
  onGenerate: () => void;
  onToggleDay: (dayNumber: number) => void;
}

type WeekFilter = 'all' | 1 | 2 | 3 | 4 | 'projects';

export function Roadmap30DayView({
  roleTitle,
  days,
  completedDays,
  isLoading,
  error,
  onGenerate,
  onToggleDay,
}: Roadmap30DayViewProps) {
  const [weekFilter, setWeekFilter] = useState<WeekFilter>('all');
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
          <span>Building your personalized 30-day study plan and mini-projects...</span>
        </div>
        <div className="mt-6 space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="border-t border-slate-100 pt-4 space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-72 max-w-full animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onGenerate}
            className="min-h-[38px] self-start rounded-md border border-red-300 bg-white px-3.5 py-1.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-100 whitespace-nowrap shrink-0 sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  if (!days || days.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          30-Day Learning Roadmap
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          Generate a practical day-by-day study schedule with daily topics, hands-on exercises, and weekly mini-projects tailored to {roleTitle}.
        </p>
        <button
          type="button"
          onClick={onGenerate}
          className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Generate 30-Day Plan
        </button>
      </section>
    );
  }

  const sortedDays = [...days].sort((a, b) => a.day - b.day);
  const filteredDays = sortedDays.filter((item) => {
    if (weekFilter === 'all') return true;
    if (weekFilter === 'projects') return item.isMiniProject;
    return item.week === weekFilter;
  });

  const miniProjectCount = sortedDays.filter((d) => d.isMiniProject).length;
  const doneCount = sortedDays.filter((d) => completedDays.includes(d.day)).length;
  const percent = sortedDays.length > 0 ? Math.round((doneCount / sortedDays.length) * 100) : 0;

  const handleCopyPlan = async () => {
    const lines = [
      `30-Day Learning Roadmap: ${roleTitle}`,
      `Completed: ${doneCount}/${sortedDays.length} days`,
      '',
      ...sortedDays.map((d) => {
        const mark = completedDays.includes(d.day) ? 'x' : ' ';
        const tag = d.isMiniProject ? ' [Mini-Project]' : '';
        return `Day ${d.day} [${mark}]${tag}: ${d.topic} (${d.estimatedMinutes})\n  Task: ${d.task}\n  Deliverable: ${d.deliverable}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <section
      aria-labelledby="roadmap-30-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Structured 4-week study plan</p>
            <h2
              id="roadmap-30-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
            >
              30-Day Learning Roadmap
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
              Follow one focused topic and hands-on task each day, plus {miniProjectCount} mini-projects to build real portfolio proof.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyPlan}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied Plan</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy 30-Day Plan</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Regenerate</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span className="font-mono tabular-nums">
              {doneCount} of {sortedDays.length} study days completed
            </span>
            <span className="font-mono tabular-nums text-slate-900">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="30-day roadmap completion"
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full bg-blue-700 transition-[width] duration-200 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Week Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter 30-day plan by week"
          className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit max-w-full"
        >
          {(
            [
              { key: 'all', label: 'All 30 Days' },
              { key: 1, label: 'Week 1: Foundations' },
              { key: 2, label: 'Week 2: Core Tools' },
              { key: 3, label: 'Week 3: Practice' },
              { key: 4, label: 'Week 4: Projects & Prep' },
              { key: 'projects', label: `Mini-Projects (${miniProjectCount})` },
            ] as const
          ).map((tab) => {
            const active = weekFilter === tab.key;
            return (
              <button
                key={String(tab.key)}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWeekFilter(tab.key)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Rows */}
      <div className="divide-y divide-slate-200">
        {filteredDays.map((item) => {
          const isDone = completedDays.includes(item.day);
          return (
            <button
              key={item.day}
              type="button"
              onClick={() => onToggleDay(item.day)}
              aria-pressed={isDone}
              className={`flex w-full items-start gap-4 p-5 sm:px-8 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                isDone ? 'bg-slate-50/70' : 'bg-white hover:bg-slate-50/40'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  isDone
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-transparent'
                }`}
              >
                <Check className="h-4 w-4 stroke-[2.5]" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-mono tabular-nums font-semibold text-slate-800">
                    Day {String(item.day).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Week {item.week}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.estimatedMinutes}</span>
                  {item.isMiniProject && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-700">Mini-Project</span>
                    </>
                  )}
                  {isDone && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-emerald-700">Completed</span>
                    </>
                  )}
                </div>

                <h3
                  className={`mt-1 text-base font-semibold ${
                    isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                  }`}
                >
                  {item.topic}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-700 max-w-3xl">
                  {item.task}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Deliverable:</span>{' '}
                  {item.deliverable}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
