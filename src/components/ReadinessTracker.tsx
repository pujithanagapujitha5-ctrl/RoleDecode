import type { JobAnalysisResult, StudyDay, InterviewQuestion } from '../types/analysis';

interface ReadinessTrackerProps {
  analysis: JobAnalysisResult;
  completedStepIds: string[];
  knownSkillNames: string[];
  roadmap30Days?: StudyDay[];
  completedDays: number[];
  interviewQuestions?: InterviewQuestion[];
  practicedQuestionIds: string[];
  onOpenTab: (tab: 'overview' | 'beginner' | 'skill-gap' | 'checklist' | 'roadmap' | 'interview') => void;
}

export function ReadinessTracker({
  analysis,
  completedStepIds,
  knownSkillNames,
  roadmap30Days,
  completedDays,
  interviewQuestions,
  practicedQuestionIds,
  onOpenTab,
}: ReadinessTrackerProps) {
  const totalMilestones = analysis.learningChecklist.length;
  const doneMilestones = analysis.learningChecklist.filter((s) =>
    completedStepIds.includes(s.id)
  ).length;

  const totalSkills = analysis.technicalSkills.length;
  const knownCount = analysis.technicalSkills.filter((s) =>
    knownSkillNames.includes(s.name)
  ).length;
  const remainingSkills = analysis.technicalSkills.filter(
    (s) => !knownSkillNames.includes(s.name)
  );

  const totalDays = roadmap30Days?.length ?? 30;
  const doneDaysCount = completedDays.length;

  const totalQuestions = interviewQuestions?.length ?? 10;
  const practicedCount = practicedQuestionIds.length;

  // Weighted progress across the user's active checklist + skill assessment
  const checklistRatio = totalMilestones > 0 ? doneMilestones / totalMilestones : 0;
  const skillRatio = totalSkills > 0 ? knownCount / totalSkills : 0;
  const readinessPercent = Math.round((checklistRatio * 0.6 + skillRatio * 0.4) * 100);

  return (
    <section
      aria-labelledby="readiness-tracker-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 px-6 py-4 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="readiness-tracker-heading"
              className="font-display text-base font-semibold text-slate-900"
            >
              Readiness Tracker
            </h2>
            <p className="text-xs text-slate-500">
              Combined from your completed checklist milestones and marked skills
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
              {readinessPercent}% Ready
            </span>
            <div
              role="progressbar"
              aria-valuenow={readinessPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Overall role readiness"
              className="h-2 w-36 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full bg-blue-700 transition-[width] duration-200 ease-out"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
        {/* 1. Completed Milestones */}
        <div className="p-5 sm:px-8">
          <p className="text-xs font-medium text-slate-500">Completed Milestones</p>
          <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900">
            {doneMilestones} / {totalMilestones}
          </p>
          <button
            type="button"
            onClick={() => onOpenTab('checklist')}
            className="mt-2 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            {doneMilestones === totalMilestones && totalMilestones > 0
              ? 'All checklist tasks done'
              : 'Continue checklist'}
          </button>
        </div>

        {/* 2. Remaining Skills */}
        <div className="p-5 sm:px-8">
          <p className="text-xs font-medium text-slate-500">Remaining Skills to Learn</p>
          <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900">
            {remainingSkills.length} of {totalSkills}
          </p>
          <p className="mt-1.5 text-xs text-slate-600 truncate">
            {remainingSkills.length > 0
              ? `Next: ${remainingSkills
                  .slice(0, 2)
                  .map((s) => s.name)
                  .join(', ')}${remainingSkills.length > 2 ? ` +${remainingSkills.length - 2}` : ''}`
              : 'All listed skills marked known'}
          </p>
          <button
            type="button"
            onClick={() => onOpenTab('skill-gap')}
            className="mt-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Update skill gaps
          </button>
        </div>

        {/* 3. 30-Day & Interview Prep */}
        <div className="p-5 sm:px-8">
          <p className="text-xs font-medium text-slate-500">30-Day Plan &amp; Interview</p>
          <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900">
            {doneDaysCount}/{totalDays} days · {practicedCount}/{totalQuestions} Q&amp;A
          </p>
          <div className="mt-2 flex items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => onOpenTab('roadmap')}
              className="text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
            >
              30-Day Plan
            </button>
            <button
              type="button"
              onClick={() => onOpenTab('interview')}
              className="text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
            >
              Interview Prep
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
