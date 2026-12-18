import { useState } from 'react';
import type {
  BeginnerGuide,
  ExplanationLanguage,
  InterviewQuestion,
  JobAnalysisResult,
  StudyDay,
} from '../types/analysis';
import { ReadinessTracker } from './ReadinessTracker';
import { BeginnerGuideView } from './BeginnerGuideView';
import { SkillGapView } from './SkillGapView';
import { LearningChecklist } from './LearningChecklist';
import { Roadmap30DayView } from './Roadmap30DayView';
import { InterviewPrepView } from './InterviewPrepView';

export type WorkspaceTab =
  | 'overview'
  | 'beginner'
  | 'skill-gap'
  | 'checklist'
  | 'roadmap'
  | 'interview';

interface AnalysisViewProps {
  analysis: JobAnalysisResult;
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  completedStepIds: string[];
  knownSkillNames: string[];
  roadmap30Days?: StudyDay[];
  completedDays: number[];
  isLoadingRoadmap: boolean;
  roadmapError: string | null;
  interviewQuestions?: InterviewQuestion[];
  practicedQuestionIds: string[];
  isLoadingInterview: boolean;
  interviewError: string | null;
  beginnerGuide?: BeginnerGuide;
  completedBeginnerStageIds: string[];
  isLoadingBeginner: boolean;
  beginnerError: string | null;
  onToggleStep: (stepId: string) => void;
  onResetProgress: () => void;
  onToggleKnownSkill: (skillName: string) => void;
  onGenerateRoadmap: () => void;
  onToggleDay: (dayNumber: number) => void;
  onGenerateInterview: () => void;
  onTogglePracticedQuestion: (questionId: string) => void;
  onGenerateBeginnerGuide: () => void;
  onToggleBeginnerStage: (stageId: string) => void;
}

export function AnalysisView({
  analysis,
  activeTab,
  onChangeTab,
  completedStepIds,
  knownSkillNames,
  roadmap30Days,
  completedDays,
  isLoadingRoadmap,
  roadmapError,
  interviewQuestions,
  practicedQuestionIds,
  isLoadingInterview,
  interviewError,
  beginnerGuide,
  completedBeginnerStageIds,
  isLoadingBeginner,
  beginnerError,
  onToggleStep,
  onResetProgress,
  onToggleKnownSkill,
  onGenerateRoadmap,
  onToggleDay,
  onGenerateInterview,
  onTogglePracticedQuestion,
  onGenerateBeginnerGuide,
  onToggleBeginnerStage,
}: AnalysisViewProps) {
  const [language, setLanguage] = useState<ExplanationLanguage>('both');

  const hasTelugu = Boolean(analysis.teluguSummary);
  const showEnglish = language === 'english' || language === 'both' || !hasTelugu;
  const showTelugu = (language === 'telugu' || language === 'both') && hasTelugu;

  const tabs: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'overview', label: 'Overview & Telugu' },
    { id: 'beginner', label: "I'm a Beginner" },
    { id: 'skill-gap', label: 'Skill Gap Analysis' },
    { id: 'checklist', label: 'Checklist' },
    { id: 'roadmap', label: '30-Day Roadmap' },
    { id: 'interview', label: 'Interview Prep' },
  ];

  return (
    <div className="space-y-6">
      {/* Persistent Readiness Tracker */}
      <ReadinessTracker
        analysis={analysis}
        completedStepIds={completedStepIds}
        knownSkillNames={knownSkillNames}
        roadmap30Days={roadmap30Days}
        completedDays={completedDays}
        interviewQuestions={interviewQuestions}
        practicedQuestionIds={practicedQuestionIds}
        onOpenTab={onChangeTab}
      />

      {/* Workspace Section Tabs */}
      <div
        role="tablist"
        aria-label="Career guidance sections"
        className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(tab.id)}
              className={`min-h-[40px] flex-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview & Telugu */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <section
            id="role-breakdown"
            aria-labelledby="role-title-heading"
            className="rounded-xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                    <span>{analysis.companyOrContext}</span>
                    <span aria-hidden="true">·</span>
                    <span>{analysis.experienceLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {analysis.technicalSkills.length} technical skills
                    </span>
                  </div>

                  <h2
                    id="role-title-heading"
                    className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance"
                  >
                    {analysis.roleTitle}
                  </h2>
                  {showTelugu && analysis.teluguRoleTitle && (
                    <p className="mt-1 text-base font-medium text-slate-600">
                      {analysis.teluguRoleTitle}
                    </p>
                  )}
                </div>

                {/* Language Switcher */}
                <div
                  role="group"
                  aria-label="Explanation language"
                  className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit shrink-0"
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
              </div>

              {/* Role Explanation in English and/or Telugu */}
              <div
                className={`mt-6 grid grid-cols-1 gap-6 ${
                  showEnglish && showTelugu ? 'lg:grid-cols-2' : ''
                }`}
              >
                {showEnglish && (
                  <div className="max-w-2xl">
                    <h3 className="text-xs font-semibold text-blue-700">
                      In simple English
                    </h3>
                    <p className="mt-1.5 text-base leading-relaxed text-slate-700">
                      {analysis.simpleSummary}
                    </p>
                  </div>
                )}

                {showTelugu && (
                  <div className="max-w-2xl">
                    <h3 className="text-xs font-semibold text-blue-700">
                      సరళమైన తెలుగులో (Simple Telugu)
                    </h3>
                    <p className="mt-1.5 text-base leading-relaxed text-slate-700">
                      {analysis.teluguSummary}
                    </p>
                  </div>
                )}
              </div>

              {!hasTelugu && language !== 'english' && (
                <p className="mt-4 text-xs text-slate-500">
                  Telugu translation was not included in this older saved item. Click Analyze Description again to generate Telugu explanations.
                </p>
              )}
            </div>

            {/* Day-to-Day Responsibilities & Jargon Decoder */}
            <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-2 lg:divide-y-0 lg:divide-x">
              <div className="p-6 sm:p-8">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  What You Will Actually Do
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Day-to-day responsibilities translated from the listing
                </p>
                <ol className="mt-5 space-y-4">
                  {analysis.dayToDayWork.map((item, idx) => {
                    const teluguLine = analysis.teluguDayToDayWork?.[idx];
                    return (
                      <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed">
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-400 pt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="space-y-1">
                          {showEnglish && <p className="text-slate-800">{item}</p>}
                          {showTelugu && teluguLine && (
                            <p className="text-slate-600">{teluguLine}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Jargon Decoder
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Buzzwords and acronyms from the posting in plain words
                </p>
                <dl className="mt-5 divide-y divide-slate-100">
                  {analysis.jargonDecoder.map((entry, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0">
                      <dt className="text-sm font-semibold text-slate-900">{entry.jargon}</dt>
                      {showEnglish && (
                        <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                          {entry.plainMeaning}
                        </dd>
                      )}
                      {showTelugu && entry.teluguMeaning && (
                        <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                          {entry.teluguMeaning}
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Quick next-step links */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onChangeTab('beginner')}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <p className="text-xs font-medium text-blue-700">New to Tech?</p>
              <p className="mt-1 font-display text-base font-semibold text-slate-900">
                I&apos;m a Beginner – Guide Me
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Start from zero with basic concepts in English &amp; Telugu.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeTab('skill-gap')}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <p className="text-xs font-medium text-blue-700">Step 1</p>
              <p className="mt-1 font-display text-base font-semibold text-slate-900">
                Check Skill Gaps
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Mark skills you know and see what to learn first.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeTab('roadmap')}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <p className="text-xs font-medium text-blue-700">Step 2</p>
              <p className="mt-1 font-display text-base font-semibold text-slate-900">
                Open 30-Day Study Plan
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Daily topics, practice tasks, and mini-projects.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeTab('interview')}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <p className="text-xs font-medium text-blue-700">Step 3</p>
              <p className="mt-1 font-display text-base font-semibold text-slate-900">
                Practice 10 Interview Q&amp;As
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Beginner-friendly questions with clear sample answers.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Beginner Guide ("I'm a Beginner – Where Should I Start?") */}
      {activeTab === 'beginner' && (
        <BeginnerGuideView
          roleTitle={analysis.roleTitle}
          guide={beginnerGuide}
          completedStageIds={completedBeginnerStageIds}
          isLoading={isLoadingBeginner}
          error={beginnerError}
          onGenerate={onGenerateBeginnerGuide}
          onToggleStage={onToggleBeginnerStage}
        />
      )}

      {/* Tab 3: Skill Gap Analysis */}
      {activeTab === 'skill-gap' && (
        <SkillGapView
          analysis={analysis}
          knownSkillNames={knownSkillNames}
          onToggleKnownSkill={onToggleKnownSkill}
        />
      )}

      {/* Tab 3: Beginner Learning Checklist */}
      {activeTab === 'checklist' && (
        <LearningChecklist
          roleTitle={analysis.roleTitle}
          steps={analysis.learningChecklist}
          completedIds={completedStepIds}
          onToggleStep={onToggleStep}
          onResetProgress={onResetProgress}
        />
      )}

      {/* Tab 4: 30-Day Learning Roadmap */}
      {activeTab === 'roadmap' && (
        <Roadmap30DayView
          roleTitle={analysis.roleTitle}
          days={roadmap30Days}
          completedDays={completedDays}
          isLoading={isLoadingRoadmap}
          error={roadmapError}
          onGenerate={onGenerateRoadmap}
          onToggleDay={onToggleDay}
        />
      )}

      {/* Tab 5: Interview Preparation */}
      {activeTab === 'interview' && (
        <InterviewPrepView
          roleTitle={analysis.roleTitle}
          questions={interviewQuestions}
          practicedIds={practicedQuestionIds}
          isLoading={isLoadingInterview}
          error={interviewError}
          onGenerate={onGenerateInterview}
          onTogglePracticed={onTogglePracticedQuestion}
        />
      )}
    </div>
  );
}
