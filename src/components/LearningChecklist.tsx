import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { ChecklistStep, LearningPhase } from '../types/analysis';

interface LearningChecklistProps {
  roleTitle: string;
  steps: ChecklistStep[];
  completedIds: string[];
  onToggleStep: (stepId: string) => void;
  onResetProgress: () => void;
}

const PHASES: Array<'All Phases' | LearningPhase> = [
  'All Phases',
  'Phase 1: Foundations',
  'Phase 2: Core Tools',
  'Phase 3: Portfolio & Practice',
];

export function LearningChecklist({
  roleTitle,
  steps,
  completedIds,
  onToggleStep,
  onResetProgress,
}: LearningChecklistProps) {
  const [phaseFilter, setPhaseFilter] = useState<'All Phases' | LearningPhase>('All Phases');
  const [copied, setCopied] = useState(false);

  const totalCount = steps.length;
  const completedCount = steps.filter((s) => completedIds.includes(s.id)).length;
  const percentComplete = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredSteps =
    phaseFilter === 'All Phases'
      ? steps
      : steps.filter((step) => step.phase === phaseFilter);

  const handleCopyChecklist = async () => {
    const lines = [
      `Learning Checklist: ${roleTitle}`,
      `Progress: ${completedCount}/${totalCount} completed`,
      '',
      ...steps.map((step, index) => {
        const mark = completedIds.includes(step.id) ? 'x' : ' ';
        return `${index + 1}. [${mark}] ${step.title} (${step.phase} · ${step.estimatedHours})\n   Task: ${step.actionTask}\n   Outcome: ${step.outcome}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted in some contexts
    }
  };

  return (
    <section
      id="learning-checklist"
      aria-labelledby="checklist-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Checklist Header */}
      <div className="border-b border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Step-by-step study plan</p>
            <h2
              id="checklist-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
            >
              Beginner Learning Checklist
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
              Check off each milestone as you build your readiness for this role. Progress saves automatically in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyChecklist}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied Checklist</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Checklist</span>
                </>
              )}
            </button>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span className="font-mono tabular-nums">
              {completedCount} of {totalCount} milestones completed
            </span>
            <span className="font-mono tabular-nums text-slate-900">{percentComplete}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percentComplete}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Learning checklist completion"
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full bg-blue-700 transition-[width] duration-200 ease-out"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>

        {/* Phase Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter checklist by learning phase"
          className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit max-w-full"
        >
          {PHASES.map((phase) => {
            const isActive = phaseFilter === phase;
            const shortLabel =
              phase === 'All Phases'
                ? 'All Phases'
                : phase.replace(/^Phase \d: /, '');
            return (
              <button
                key={phase}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPhaseFilter(phase)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Checklist Rows */}
      <div className="divide-y divide-slate-200">
        {filteredSteps.map((step) => {
          const isCompleted = completedIds.includes(step.id);
          const originalIndex = steps.findIndex((s) => s.id === step.id) + 1;
          const stepNumber = String(originalIndex).padStart(2, '0');

          return (
            <div
              key={step.id}
              className={`transition-colors ${
                isCompleted ? 'bg-slate-50/70' : 'bg-white hover:bg-slate-50/40'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleStep(step.id)}
                aria-pressed={isCompleted}
                className="flex w-full items-start gap-4 p-5 sm:px-8 sm:py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
              >
                {/* Checkbox control (>= 40px touch target wrapper) */}
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isCompleted
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-transparent'
                  }`}
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                </span>

                <div className="min-w-0 flex-1">
                  {/* Unboxed metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-medium text-slate-700">
                      {stepNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{step.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{step.estimatedHours}</span>
                    {isCompleted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Completed
                        </span>
                      </>
                    )}
                  </div>

                  <h3
                    className={`mt-1.5 text-base font-semibold transition-colors ${
                      isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {step.title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 max-w-3xl">
                    {step.actionTask}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Outcome:</span> {step.outcome}
                  </p>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
