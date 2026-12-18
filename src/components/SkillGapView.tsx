import { useState } from 'react';
import { BookOpen, Check, CheckCircle2 } from 'lucide-react';
import type { JobAnalysisResult } from '../types/analysis';

interface SkillGapViewProps {
  analysis: JobAnalysisResult;
  knownSkillNames: string[];
  onToggleKnownSkill: (skillName: string) => void;
}

type SkillGapFilter =
  | 'All'
  | 'Core Required'
  | 'Helpful Bonus'
  | 'Beginner-Friendly'
  | 'Gap Only';

export function SkillGapView({
  analysis,
  knownSkillNames,
  onToggleKnownSkill,
}: SkillGapViewProps) {
  const [filter, setFilter] = useState<SkillGapFilter>('All');

  const sortedStartHere = [...analysis.startHereSkills].sort((a, b) => a.order - b.order);

  const coreSkills = analysis.technicalSkills.filter(
    (s) => s.importance === 'Core Required'
  );
  const bonusSkills = analysis.technicalSkills.filter(
    (s) => s.importance === 'Helpful Bonus'
  );
  const beginnerSkills = analysis.technicalSkills.filter(
    (s) => (s.difficulty ?? 'Beginner-Friendly') === 'Beginner-Friendly'
  );
  const remainingGapSkills = analysis.technicalSkills.filter(
    (s) => !knownSkillNames.includes(s.name)
  );

  const filteredSkills = analysis.technicalSkills.filter((skill) => {
    if (filter === 'Core Required') return skill.importance === 'Core Required';
    if (filter === 'Helpful Bonus') return skill.importance === 'Helpful Bonus';
    if (filter === 'Beginner-Friendly') {
      return (skill.difficulty ?? 'Beginner-Friendly') === 'Beginner-Friendly';
    }
    if (filter === 'Gap Only') return !knownSkillNames.includes(skill.name);
    return true;
  });

  return (
    <div id="skill-gap-section" className="space-y-8">
      {/* 1. Learn First Priority */}
      <section
        aria-labelledby="learn-first-heading"
        className="rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-6 sm:p-8">
          <p className="text-xs font-medium text-amber-700">Learn these first</p>
          <h2
            id="learn-first-heading"
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
          >
            Recommended Starting Skills
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Start with these three foundational skills in order before tackling more advanced tools.
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-3 md:divide-y-0 md:divide-x">
          {sortedStartHere.map((item) => (
            <div key={item.order} className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono tabular-nums font-semibold text-blue-700">
                  Start #{item.order}
                </span>
                <span className="font-mono tabular-nums">{item.estimatedTime}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                {item.skill}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.reasonToStartHere}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Interactive Skill Gap Analysis */}
      <section
        aria-labelledby="skill-gap-heading"
        className="rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700">Interactive skill assessment</p>
              <h2
                id="skill-gap-heading"
                className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900"
              >
                Skill Gap Analysis
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Click any skill you already know to see your remaining skill gaps and update your readiness tracker.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-mono tabular-nums">
              <span>{coreSkills.length} required</span>
              <span aria-hidden="true">·</span>
              <span>{bonusSkills.length} bonus</span>
              <span aria-hidden="true">·</span>
              <span>{beginnerSkills.length} beginner-level</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-900">
                {remainingGapSkills.length} gap{remainingGapSkills.length === 1 ? '' : 's'} remaining
              </span>
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter skills by gap or requirement"
            className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit max-w-full"
          >
            {(
              [
                { key: 'All', label: `All (${analysis.technicalSkills.length})` },
                { key: 'Core Required', label: `Required (${coreSkills.length})` },
                { key: 'Helpful Bonus', label: `Bonus (${bonusSkills.length})` },
                { key: 'Beginner-Friendly', label: `Beginner-Level (${beginnerSkills.length})` },
                { key: 'Gap Only', label: `Still To Learn (${remainingGapSkills.length})` },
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
        </div>

        {/* Skill List */}
        {filteredSkills.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No skills match this filter. Try switching back to All Skills.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredSkills.map((skill, idx) => {
              const isKnown = knownSkillNames.includes(skill.name);
              const difficulty = skill.difficulty ?? 'Beginner-Friendly';

              return (
                <button
                  key={`${skill.name}-${idx}`}
                  type="button"
                  onClick={() => onToggleKnownSkill(skill.name)}
                  aria-pressed={isKnown}
                  className={`flex w-full items-start gap-4 p-5 sm:px-8 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                    isKnown ? 'bg-slate-50/70' : 'bg-white hover:bg-slate-50/40'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isKnown
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {skill.name}
                      </span>

                      <span className="text-xs text-slate-500">
                        {skill.category}
                        <span aria-hidden="true"> · </span>
                        <span
                          className={
                            skill.importance === 'Core Required'
                              ? 'font-medium text-blue-700'
                              : 'text-slate-500'
                          }
                        >
                          {skill.importance}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{difficulty}</span>
                        <span aria-hidden="true"> · </span>
                        <span className={isKnown ? 'font-medium text-emerald-700' : 'text-amber-700'}>
                          {isKnown ? 'Known' : 'To Learn'}
                        </span>
                      </span>
                    </div>

                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {skill.plainEnglish}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Soft Skills & Qualifications */}
        <div className="grid grid-cols-1 divide-y divide-slate-200 border-t border-slate-200 lg:grid-cols-2 lg:divide-y-0 lg:divide-x">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                Soft Skills Expected
              </h3>
            </div>
            <ul className="mt-4 space-y-4">
              {analysis.softSkills.map((soft, idx) => (
                <li key={idx} className="text-sm">
                  <p className="font-semibold text-slate-900">{soft.name}</p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">{soft.whyItMatters}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                Qualifications &amp; Eligibility
              </h3>
            </div>
            <ul className="mt-4 space-y-4">
              {analysis.qualifications.map((qual, idx) => (
                <li key={idx} className="text-sm">
                  <p className="text-xs font-medium text-slate-500">{qual.type}</p>
                  <p className="mt-0.5 leading-relaxed text-slate-800">{qual.requirement}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
