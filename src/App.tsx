import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Compass, Eraser, Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { AnalysisView, type WorkspaceTab } from './components/AnalysisView';
import { SavedRolesView } from './components/SavedRolesView';
import { SAMPLE_JOB_DESCRIPTIONS } from './data/sampleJobs';
import type {
  BeginnerGuide,
  InterviewQuestion,
  JobAnalysisResult,
  SavedAnalysis,
  StudyDay,
} from './types/analysis';

const STORAGE_KEY = 'roledecode_saved_analyses_v1';

function loadSavedAnalyses(): SavedAnalysis[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function postJsonWithTimeout<T>(
  url: string,
  body: Record<string, unknown>,
  timeoutMs = 45_000
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let data: Record<string, unknown> = {};
    try {
      data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      data = {};
    }

    if (!response.ok) {
      throw new Error(
        typeof data.error === 'string'
          ? data.error
          : `Request failed (HTTP ${response.status}). Please try again.`
      );
    }

    return data as T;
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request timed out. Please try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function createUniqueRoleId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `role-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [description, setDescription] = useState<string>(SAMPLE_JOB_DESCRIPTIONS[0].text);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(
    SAMPLE_JOB_DESCRIPTIONS[0].id
  );
  const [savedItems, setSavedItems] = useState<SavedAnalysis[]>(() => loadSavedAnalyses());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const initial = loadSavedAnalyses();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [viewMode, setViewMode] = useState<'analyzer' | 'saved'>('analyzer');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [roadmapLoadingById, setRoadmapLoadingById] = useState<Record<string, boolean>>({});
  const [roadmapErrorById, setRoadmapErrorById] = useState<Record<string, string | null>>({});

  const [interviewLoadingById, setInterviewLoadingById] = useState<Record<string, boolean>>({});
  const [interviewErrorById, setInterviewErrorById] = useState<Record<string, string | null>>({});

  const [beginnerLoadingById, setBeginnerLoadingById] = useState<Record<string, boolean>>({});
  const [beginnerErrorById, setBeginnerErrorById] = useState<Record<string, string | null>>({});

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const activeAnalysisRequestRef = useRef<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  const activeSaved = savedItems.find((item) => item.id === activeId) ?? null;

  const updateItemById = (
    targetId: string,
    updater: (item: SavedAnalysis) => SavedAnalysis
  ) => {
    setSavedItems((prev) =>
      prev.map((item) => (item.id === targetId ? updater(item) : item))
    );
  };

  const runAnalysis = async (
    textToAnalyze: string,
    targetTab: WorkspaceTab = 'overview'
  ): Promise<SavedAnalysis | null> => {
    const trimmed = textToAnalyze.trim();
    if (trimmed.length < 30) {
      setErrorMessage(
        'Please enter at least 30 characters from a job or internship posting before analyzing.'
      );
      return null;
    }

    const requestSeq = ++activeAnalysisRequestRef.current;

    // Immediately clear previous active role so stale data never renders during or after a failed new request
    setActiveId(null);
    setActiveTab(targetTab);
    setErrorMessage(null);
    setIsAnalyzing(true);
    setViewMode('analyzer');

    try {
      const data = await postJsonWithTimeout<{ analysis?: JobAnalysisResult }>(
        '/api/analyze',
        { description: trimmed },
        65_000
      );

      if (requestSeq !== activeAnalysisRequestRef.current) {
        return null;
      }

      if (!data.analysis) {
        throw new Error('The server returned an empty analysis. Please try again.');
      }

      const newEntry: SavedAnalysis = {
        id: createUniqueRoleId(),
        createdAt: new Date().toISOString(),
        sourceDescription: trimmed,
        analysis: data.analysis,
        completedStepIds: [],
        knownSkillNames: [],
        completedDays: [],
        practicedQuestionIds: [],
        completedBeginnerStageIds: [],
      };

      setSavedItems((prev) => [newEntry, ...prev].slice(0, 15));
      setActiveId(newEntry.id);
      setActiveTab(targetTab);

      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);

      return newEntry;
    } catch (err: unknown) {
      if (requestSeq !== activeAnalysisRequestRef.current) {
        return null;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while analyzing the description.';
      setErrorMessage(message);
      return null;
    } finally {
      if (requestSeq === activeAnalysisRequestRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const generateRoadmapForItem = async (target: SavedAnalysis) => {
    const targetId = target.id;
    setRoadmapErrorById((prev) => ({ ...prev, [targetId]: null }));
    setRoadmapLoadingById((prev) => ({ ...prev, [targetId]: true }));

    try {
      const data = await postJsonWithTimeout<{ days?: StudyDay[] }>(
        '/api/roadmap',
        {
          roleTitle: target.analysis.roleTitle,
          description: target.sourceDescription,
          skills: target.analysis.technicalSkills.map((s) => s.name),
        },
        75_000
      );

      if (!Array.isArray(data.days) || data.days.length === 0) {
        throw new Error('Could not generate the 30-day roadmap. Please try again.');
      }

      updateItemById(targetId, (item) => ({ ...item, roadmap30Days: data.days }));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate 30-day study plan.';
      setRoadmapErrorById((prev) => ({ ...prev, [targetId]: msg }));
    } finally {
      setRoadmapLoadingById((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const generateInterviewForItem = async (target: SavedAnalysis) => {
    const targetId = target.id;
    setInterviewErrorById((prev) => ({ ...prev, [targetId]: null }));
    setInterviewLoadingById((prev) => ({ ...prev, [targetId]: true }));

    try {
      const data = await postJsonWithTimeout<{ questions?: InterviewQuestion[] }>(
        '/api/interview',
        {
          roleTitle: target.analysis.roleTitle,
          description: target.sourceDescription,
          skills: target.analysis.technicalSkills.map((s) => s.name),
        },
        60_000
      );

      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('Could not generate interview questions. Please try again.');
      }

      updateItemById(targetId, (item) => ({ ...item, interviewQuestions: data.questions }));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate interview questions.';
      setInterviewErrorById((prev) => ({ ...prev, [targetId]: msg }));
    } finally {
      setInterviewLoadingById((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const generateBeginnerGuideForItem = async (target: SavedAnalysis) => {
    const targetId = target.id;
    setBeginnerErrorById((prev) => ({ ...prev, [targetId]: null }));
    setBeginnerLoadingById((prev) => ({ ...prev, [targetId]: true }));

    try {
      const data = await postJsonWithTimeout<{ guide?: BeginnerGuide }>(
        '/api/beginner-guide',
        {
          roleTitle: target.analysis.roleTitle,
          description: target.sourceDescription,
          skills: target.analysis.technicalSkills.map((s) => s.name),
        },
        60_000
      );

      if (!data.guide || !Array.isArray(data.guide.stages)) {
        throw new Error('Could not generate the beginner guide. Please try again.');
      }

      updateItemById(targetId, (item) => ({ ...item, beginnerGuide: data.guide }));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate your beginner guide.';
      setBeginnerErrorById((prev) => ({ ...prev, [targetId]: msg }));
    } finally {
      setBeginnerLoadingById((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const handleBeginnerGuideMe = async () => {
    const trimmed = description.trim();
    if (trimmed.length < 30) {
      setErrorMessage(
        'Please paste a job or internship description (at least 30 characters) so we can guide you where to start.'
      );
      return;
    }

    setViewMode('analyzer');

    if (activeSaved && activeSaved.sourceDescription === trimmed) {
      setActiveTab('beginner');
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      if (!activeSaved.beginnerGuide && !beginnerLoadingById[activeSaved.id]) {
        await generateBeginnerGuideForItem(activeSaved);
      }
      return;
    }

    const created = await runAnalysis(trimmed, 'beginner');
    if (created) {
      await generateBeginnerGuideForItem(created);
    }
  };

  const handleTabChange = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (!activeSaved) return;

    if (tab === 'beginner' && !activeSaved.beginnerGuide && !beginnerLoadingById[activeSaved.id]) {
      generateBeginnerGuideForItem(activeSaved);
    }
    if (tab === 'roadmap' && !activeSaved.roadmap30Days && !roadmapLoadingById[activeSaved.id]) {
      generateRoadmapForItem(activeSaved);
    }
    if (tab === 'interview' && !activeSaved.interviewQuestions && !interviewLoadingById[activeSaved.id]) {
      generateInterviewForItem(activeSaved);
    }
  };

  const handleSelectSample = (sampleId: string) => {
    const found = SAMPLE_JOB_DESCRIPTIONS.find((s) => s.id === sampleId);
    if (!found) return;
    setSelectedSampleId(found.id);
    setDescription(found.text);
    setErrorMessage(null);
    setViewMode('analyzer');
    if (activeSaved && activeSaved.sourceDescription !== found.text.trim()) {
      setActiveId(null);
    }
  };

  const handleToggleChecklistStep = (stepId: string) => {
    if (!activeSaved) return;
    const targetId = activeSaved.id;
    updateItemById(targetId, (item) => {
      const exists = item.completedStepIds.includes(stepId);
      return {
        ...item,
        completedStepIds: exists
          ? item.completedStepIds.filter((id) => id !== stepId)
          : [...item.completedStepIds, stepId],
      };
    });
  };

  const handleResetProgress = () => {
    if (!activeSaved) return;
    updateItemById(activeSaved.id, (item) => ({ ...item, completedStepIds: [] }));
  };

  const handleToggleKnownSkill = (skillName: string) => {
    if (!activeSaved) return;
    updateItemById(activeSaved.id, (item) => {
      const current = item.knownSkillNames ?? [];
      const exists = current.includes(skillName);
      return {
        ...item,
        knownSkillNames: exists
          ? current.filter((n) => n !== skillName)
          : [...current, skillName],
      };
    });
  };

  const handleToggleStudyDay = (dayNumber: number) => {
    if (!activeSaved) return;
    updateItemById(activeSaved.id, (item) => {
      const current = item.completedDays ?? [];
      const exists = current.includes(dayNumber);
      return {
        ...item,
        completedDays: exists
          ? current.filter((d) => d !== dayNumber)
          : [...current, dayNumber],
      };
    });
  };

  const handleTogglePracticedQuestion = (questionId: string) => {
    if (!activeSaved) return;
    updateItemById(activeSaved.id, (item) => {
      const current = item.practicedQuestionIds ?? [];
      const exists = current.includes(questionId);
      return {
        ...item,
        practicedQuestionIds: exists
          ? current.filter((id) => id !== questionId)
          : [...current, questionId],
      };
    });
  };

  const handleToggleBeginnerStage = (stageId: string) => {
    if (!activeSaved) return;
    updateItemById(activeSaved.id, (item) => {
      const current = item.completedBeginnerStageIds ?? [];
      const exists = current.includes(stageId);
      return {
        ...item,
        completedBeginnerStageIds: exists
          ? current.filter((id) => id !== stageId)
          : [...current, stageId],
      };
    });
  };

  const handleNavigate = (target: 'analyzer' | 'breakdown' | 'checklist' | 'saved') => {
    if (target === 'saved') {
      setViewMode('saved');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setViewMode('analyzer');
    if (target === 'analyzer') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      textareaRef.current?.focus();
    } else if (target === 'breakdown') {
      setActiveTab('overview');
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else if (target === 'checklist') {
      setActiveTab('checklist');
      window.setTimeout(() => {
        document.getElementById('learning-checklist')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  };

  const handlePrimaryHeaderAction = () => {
    setViewMode('analyzer');
    if (activeSaved) {
      activeAnalysisRequestRef.current += 1;
      setIsAnalyzing(false);
      setDescription('');
      setSelectedSampleId(null);
      setActiveId(null);
      setErrorMessage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => textareaRef.current?.focus(), 60);
    } else {
      const sample = SAMPLE_JOB_DESCRIPTIONS[0];
      setSelectedSampleId(sample.id);
      setDescription(sample.text);
      runAnalysis(sample.text);
    }
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const activeIsLoadingBeginner = activeSaved ? Boolean(beginnerLoadingById[activeSaved.id]) : false;
  const activeIsLoadingRoadmap = activeSaved ? Boolean(roadmapLoadingById[activeSaved.id]) : false;
  const activeIsLoadingInterview = activeSaved ? Boolean(interviewLoadingById[activeSaved.id]) : false;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        hasAnalysis={Boolean(activeSaved)}
        savedCount={savedItems.length}
        activeSection={viewMode}
        onNavigate={handleNavigate}
        onPrimaryAction={handlePrimaryHeaderAction}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {viewMode === 'saved' ? (
          <SavedRolesView
            items={savedItems}
            activeId={activeId}
            onSelect={(item) => {
              setActiveId(item.id);
              setDescription(item.sourceDescription);
              setSelectedSampleId(null);
              setActiveTab('overview');
              setErrorMessage(null);
              setViewMode('analyzer');
              window.setTimeout(() => {
                resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 60);
            }}
            onDelete={handleDeleteSaved}
            onStartNew={() => {
              setViewMode('analyzer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
              window.setTimeout(() => textareaRef.current?.focus(), 60);
            }}
          />
        ) : (
          <div className="space-y-10">
            {/* Hero Intro */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <p className="text-xs font-medium text-blue-700">
                  For students &amp; early-career applicants · English &amp; తెలుగు
                </p>
                <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                  Decode any job posting into a clear career roadmap.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  Paste a job or internship description to get simple English and Telugu explanations, skill gap analysis, a 30-day study plan, and interview prep.
                </p>
              </div>

              {savedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode('saved')}
                  className="md:hidden self-start text-sm font-medium text-blue-700 hover:underline underline-offset-4"
                >
                  Saved Roles ({savedItems.length})
                </button>
              )}
            </div>

            {/* Two-Column Input Workspace */}
            <section
              aria-labelledby="input-heading"
              className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch"
            >
              {/* Left Column: Paste & Analyze */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h2 id="input-heading" className="font-display text-lg font-semibold text-slate-900">
                    Job or Internship Description
                  </h2>

                  {/* Sample Selector Tabs */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-500 mr-1">Samples:</span>
                    {SAMPLE_JOB_DESCRIPTIONS.map((sample) => {
                      const isSelected = selectedSampleId === sample.id;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => handleSelectSample(sample.id)}
                          className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            isSelected
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {sample.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label htmlFor="job-description-input" className="sr-only">
                  Paste job or internship description
                </label>
                <textarea
                  ref={textareaRef}
                  id="job-description-input"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setSelectedSampleId(null);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Paste the full job or internship description here (responsibilities, qualifications, preferred skills)..."
                  rows={10}
                  className="mt-4 w-full flex-1 resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => runAnalysis(description)}
                      disabled={isAnalyzing}
                      className="min-h-[36px] self-start rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-800 transition-colors hover:bg-red-100 whitespace-nowrap shrink-0 sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono tabular-nums text-xs text-slate-500">
                    {description.trim().length.toLocaleString()} characters
                  </span>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDescription('');
                        setSelectedSampleId(null);
                        setErrorMessage(null);
                        setActiveId(null);
                        textareaRef.current?.focus();
                      }}
                      disabled={isAnalyzing || activeIsLoadingBeginner || description.length === 0}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <Eraser className="h-4 w-4" aria-hidden="true" />
                      <span>Clear</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleBeginnerGuideMe}
                      disabled={isAnalyzing || activeIsLoadingBeginner}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100 disabled:opacity-70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      <span>I&apos;m a Beginner – Guide Me</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => runAnalysis(description)}
                      disabled={isAnalyzing || activeIsLoadingBeginner}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <span>Analyze Description</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Career Platform Guide */}
              <aside
                aria-label="What this platform includes"
                className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    What You Get
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Everything you need to go from confused posting to interview-ready:
                  </p>

                  <ol className="mt-5 space-y-4">
                    <li>
                      <p className="text-xs font-mono tabular-nums font-medium text-blue-700">
                        01 · English + Telugu Overview
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        Plain-language role summaries and jargon translation in both English and Telugu.
                      </p>
                    </li>
                    <li>
                      <p className="text-xs font-mono tabular-nums font-medium text-blue-700">
                        02 · Skill Gap Analysis
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        Required, bonus, beginner-level, and priority starting skills with self-assessment.
                      </p>
                    </li>
                    <li>
                      <p className="text-xs font-mono tabular-nums font-medium text-blue-700">
                        03 · 30-Day Roadmap &amp; Checklist
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        Daily study topics, hands-on mini-projects, and milestone tracking.
                      </p>
                    </li>
                    <li>
                      <p className="text-xs font-mono tabular-nums font-medium text-blue-700">
                        04 · Interview Prep &amp; Readiness
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        10 role-specific beginner Q&amp;As and a live readiness progress tracker.
                      </p>
                    </li>
                  </ol>
                </div>

                {savedItems.length > 0 && (
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <button
                      type="button"
                      onClick={() => setViewMode('saved')}
                      className="text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
                    >
                      View {savedItems.length} saved role{' '}
                      {savedItems.length === 1 ? 'roadmap' : 'roadmaps'}
                    </button>
                  </div>
                )}
              </aside>
            </section>

            {/* Results Area */}
            <div ref={resultsRef} className="scroll-mt-20">
              {isAnalyzing ? (
                <div
                  aria-live="polite"
                  aria-busy="true"
                  className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
                >
                  <div className="space-y-3">
                    <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
                    <div className="h-8 w-80 max-w-full animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-5/6 max-w-xl animate-pulse rounded bg-slate-100" />
                  </div>
                  <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 md:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="space-y-2.5">
                        <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                        <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
                        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                        <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : activeSaved ? (
                <AnalysisView
                  key={activeSaved.id}
                  analysis={activeSaved.analysis}
                  activeTab={activeTab}
                  onChangeTab={handleTabChange}
                  completedStepIds={activeSaved.completedStepIds}
                  knownSkillNames={activeSaved.knownSkillNames ?? []}
                  roadmap30Days={activeSaved.roadmap30Days}
                  completedDays={activeSaved.completedDays ?? []}
                  isLoadingRoadmap={activeIsLoadingRoadmap}
                  roadmapError={roadmapErrorById[activeSaved.id] ?? null}
                  interviewQuestions={activeSaved.interviewQuestions}
                  practicedQuestionIds={activeSaved.practicedQuestionIds ?? []}
                  isLoadingInterview={activeIsLoadingInterview}
                  interviewError={interviewErrorById[activeSaved.id] ?? null}
                  beginnerGuide={activeSaved.beginnerGuide}
                  completedBeginnerStageIds={activeSaved.completedBeginnerStageIds ?? []}
                  isLoadingBeginner={activeIsLoadingBeginner}
                  beginnerError={beginnerErrorById[activeSaved.id] ?? null}
                  onToggleStep={handleToggleChecklistStep}
                  onResetProgress={handleResetProgress}
                  onToggleKnownSkill={handleToggleKnownSkill}
                  onGenerateRoadmap={() => generateRoadmapForItem(activeSaved)}
                  onToggleDay={handleToggleStudyDay}
                  onGenerateInterview={() => generateInterviewForItem(activeSaved)}
                  onTogglePracticedQuestion={handleTogglePracticedQuestion}
                  onGenerateBeginnerGuide={() => generateBeginnerGuideForItem(activeSaved)}
                  onToggleBeginnerStage={handleToggleBeginnerStage}
                />
              ) : errorMessage ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Analysis did not complete
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-lg text-sm text-slate-600">
                    {errorMessage}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => runAnalysis(description)}
                      disabled={isAnalyzing}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      Try Again
                    </button>
                    {savedItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setViewMode('saved')}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        View Saved Roles ({savedItems.length})
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Ready to decode your posting
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-lg text-sm text-slate-600">
                    Choose one of the sample internships above or paste your own job description, then click <span className="font-medium text-slate-900">Analyze Description</span> or <span className="font-medium text-slate-900">I&apos;m a Beginner – Guide Me</span>.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>RoleDecode · Student Career &amp; Skill Roadmap Platform</span>
          <span>Powered by Gemini API</span>
        </div>
      </footer>
    </div>
  );
}
