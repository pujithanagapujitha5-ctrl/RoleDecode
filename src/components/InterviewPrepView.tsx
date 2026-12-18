import { useState } from 'react';
import { AlertCircle, Check, ChevronDown, ChevronUp, Loader2, RefreshCw } from 'lucide-react';
import type { InterviewQuestion } from '../types/analysis';

interface InterviewPrepViewProps {
  roleTitle: string;
  questions?: InterviewQuestion[];
  practicedIds: string[];
  isLoading: boolean;
  error: string | null;
  onGenerate: () => void;
  onTogglePracticed: (questionId: string) => void;
}

export function InterviewPrepView({
  roleTitle,
  questions,
  practicedIds,
  isLoading,
  error,
  onGenerate,
  onTogglePracticed,
}: InterviewPrepViewProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'todo' | 'practiced'>('all');

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
          <span>Preparing 10 beginner-friendly interview questions and answers...</span>
        </div>
        <div className="mt-6 space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="border-t border-slate-100 pt-4 space-y-2">
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-96 max-w-full animate-pulse rounded bg-slate-200" />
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

  if (!questions || questions.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Interview Preparation
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          Generate 10 beginner-friendly interview questions with clear, simple answers tailored to {roleTitle}.
        </p>
        <button
          type="button"
          onClick={onGenerate}
          className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Generate 10 Questions
        </button>
      </section>
    );
  }

  const practicedCount = questions.filter((q) => practicedIds.includes(q.id)).length;
  const filteredQuestions = questions.filter((q) => {
    if (filter === 'practiced') return practicedIds.includes(q.id);
    if (filter === 'todo') return !practicedIds.includes(q.id);
    return true;
  });

  const allExpanded =
    filteredQuestions.length > 0 &&
    filteredQuestions.every((q) => expandedIds.includes(q.id));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(filteredQuestions.map((q) => q.id));
    }
  };

  return (
    <section
      aria-labelledby="interview-prep-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Practice Q&amp;A</p>
            <h2
              id="interview-prep-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
            >
              Beginner Interview Preparation
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
              Practice answering each question in your own words first, then reveal the simple sample answer and mark it practiced.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {allExpanded ? 'Hide All Answers' : 'Show All Answers'}
            </button>
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Set</span>
            </button>
          </div>
        </div>

        {/* Filter & Progress Row */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter interview questions"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit"
          >
            {(
              [
                { key: 'all', label: `All (${questions.length})` },
                { key: 'todo', label: `To Practice (${questions.length - practicedCount})` },
                { key: 'practiced', label: `Practiced (${practicedCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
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

          <span className="font-mono tabular-nums text-xs text-slate-600">
            {practicedCount} of {questions.length} questions practiced
          </span>
        </div>
      </div>

      {/* Question List */}
      <div className="divide-y divide-slate-200">
        {filteredQuestions.map((item) => {
          const originalIdx = questions.findIndex((q) => q.id === item.id) + 1;
          const isExpanded = expandedIds.includes(item.id);
          const isPracticed = practicedIds.includes(item.id);

          return (
            <div key={item.id} className="p-6 sm:px-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-semibold text-blue-700">
                      Q{String(originalIdx).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.topic}</span>
                    {isPracticed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Practiced
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-slate-900 leading-snug">
                    {item.question}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleExpand(item.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <span>{isExpanded ? 'Hide Answer' : 'Show Answer'}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onTogglePracticed(item.id)}
                    aria-pressed={isPracticed}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isPracticed
                        ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isPracticed ? 'Practiced' : 'Mark Practiced'}</span>
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
                  <p className="font-medium text-slate-900">Simple Answer</p>
                  <p className="mt-1 leading-relaxed text-slate-700">{item.simpleAnswer}</p>
                  <p className="mt-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Interview Tip:</span> {item.tip}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
