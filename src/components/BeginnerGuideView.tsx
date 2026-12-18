import { useState } from 'react';
import { AlertCircle, Check, Compass, Loader2, RefreshCw } from 'lucide-react';
import type { BeginnerGuide, ExplanationLanguage } from '../types/analysis';

interface BeginnerGuideViewProps {
  roleTitle: string;
  guide?: BeginnerGuide;
  completedStageIds: string[];
  isLoading: boolean;
  error: string | null;
  onGenerate: () => void;
  onToggleStage: (stageId: string) => void;
}

export function BeginnerGuideView({
  roleTitle,
  guide,
  completedStageIds,
  isLoading,
  error,
  onGenerate,
  onToggleStage,
}: BeginnerGuideViewProps) {
  const [language, setLanguage] = useState<ExplanationLanguage>('both');

  if (isLoading) {
    return (
      <section
        id="beginner-guide-section"
        aria-live="polite"
        aria-busy="true"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
          <span>Creating your step-by-step beginner guide in English and Telugu...</span>
        </div>
        <div className="mt-6 space-y-5">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="border-t border-slate-100 pt-4 space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-80 max-w-full animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="beginner-guide-section" className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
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

  if (!guide) {
    return (
      <section id="beginner-guide-section" className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-blue-700">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold text-slate-900">
          I&apos;m a Beginner – Where Should I Start?
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
          New to {roleTitle}? Generate a zero-to-ready path starting from basic concepts through mini-projects and interview prep, explained in English and Telugu.
        </p>
        <button
          type="button"
          onClick={onGenerate}
          className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          I&apos;m a Beginner – Guide Me
        </button>
      </section>
    );
  }

  const showEnglish = language === 'english' || language === 'both';
  const showTelugu = language === 'telugu' || language === 'both';

  const totalStages = guide.stages.length;
  const completedCount = guide.stages.filter((s) =>
    completedStageIds.includes(s.id)
  ).length;
  const percent = totalStages > 0 ? Math.round((completedCount / totalStages) * 100) : 0;

  return (
    <section
      id="beginner-guide-section"
      aria-labelledby="beginner-guide-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Header & First-Thing-To-Learn Anchor */}
      <div className="border-b border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Absolute beginner path · No prior knowledge assumed
            </p>
            <h2
              id="beginner-guide-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
            >
              Where Should I Start? — {roleTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Beginner guide language"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(
                [
                  { key: 'both', label: 'EN + తెలుగు' },
                  { key: 'english', label: 'English' },
                  { key: 'telugu', label: 'తెలుగు' },
                ] as const
              ).map((opt) => {
                const active = language === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setLanguage(opt.key)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Regenerate</span>
            </button>
          </div>
        </div>

        {/* First Thing to Learn Callout (Clean Surface, No Border-l-4) */}
        <div
          className={`mt-6 grid grid-cols-1 gap-6 rounded-lg bg-slate-50 p-5 ${
            showEnglish && showTelugu ? 'lg:grid-cols-2' : ''
          }`}
        >
          {showEnglish && (
            <div>
              <p className="text-xs font-semibold text-blue-700">
                What to learn first (In English)
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {guide.firstThingToLearn}
              </p>
              <p className="mt-2 text-xs text-slate-600">{guide.encouragementNote}</p>
            </div>
          )}

          {showTelugu && (
            <div>
              <p className="text-xs font-semibold text-blue-700">
                ముందుగా ఏమి నేర్చుకోవాలి (తెలుగులో)
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {guide.teluguFirstThingToLearn}
              </p>
              <p className="mt-2 text-xs text-slate-600">{guide.teluguEncouragementNote}</p>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span className="font-mono tabular-nums">
              {completedCount} of {totalStages} beginner stages completed
            </span>
            <span className="font-mono tabular-nums text-slate-900">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Beginner learning path progress"
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full bg-blue-700 transition-[width] duration-200 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5 Ordered Stages */}
      <div className="divide-y divide-slate-200">
        {guide.stages.map((stage, idx) => {
          const isCompleted = completedStageIds.includes(stage.id);
          const stageNum = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={stage.id}
              className={`p-6 sm:p-8 transition-colors ${
                isCompleted ? 'bg-slate-50/70' : 'bg-white'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-semibold text-blue-700">
                      Stage {stageNum}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800">{stage.stageKey}</span>
                    <span aria-hidden="true">·</span>
                    <span>{stage.stageSubtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{stage.estimatedTime}</span>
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
                    className={`mt-2 font-display text-lg font-semibold ${
                      isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {stage.focusTitle}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleStage(stage.id)}
                  aria-pressed={isCompleted}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isCompleted
                      ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isCompleted ? 'Completed' : 'Mark Stage Complete'}</span>
                </button>
              </div>

              {/* Bilingual Stage Explanations & Practical Task */}
              <div
                className={`mt-4 grid grid-cols-1 gap-6 ${
                  showEnglish && showTelugu ? 'lg:grid-cols-2' : ''
                }`}
              >
                {showEnglish && (
                  <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-slate-700">
                      {stage.englishExplanation}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-800">
                      <span className="font-semibold text-slate-900">Practical Task: </span>
                      {stage.practicalTask}
                    </p>
                  </div>
                )}

                {showTelugu && (
                  <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-slate-700">
                      {stage.teluguExplanation}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-800">
                      <span className="font-semibold text-slate-900">ప్రాక్టికల్ టాస్క్: </span>
                      {stage.teluguPracticalTask}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
