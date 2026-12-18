export type SkillCategory = 'Language' | 'Framework & Tool' | 'Concept & Practice' | 'Platform & Cloud';

export type SkillImportance = 'Core Required' | 'Helpful Bonus';

export type SkillDifficulty = 'Beginner-Friendly' | 'Intermediate';

export type ExplanationLanguage = 'english' | 'telugu' | 'both';

export interface TechnicalSkill {
  name: string;
  category: SkillCategory;
  importance: SkillImportance;
  difficulty: SkillDifficulty;
  plainEnglish: string;
}

export interface SoftSkill {
  name: string;
  whyItMatters: string;
}

export interface QualificationItem {
  requirement: string;
  type: 'Education' | 'Experience' | 'Portfolio & Proof' | 'Eligibility';
}

export interface JargonTerm {
  jargon: string;
  plainMeaning: string;
  teluguMeaning?: string;
}

export interface PrioritySkill {
  skill: string;
  order: number;
  reasonToStartHere: string;
  estimatedTime: string;
}

export type LearningPhase = 'Phase 1: Foundations' | 'Phase 2: Core Tools' | 'Phase 3: Portfolio & Practice';

export interface ChecklistStep {
  id: string;
  phase: LearningPhase;
  title: string;
  actionTask: string;
  estimatedHours: string;
  outcome: string;
}

export interface StudyDay {
  day: number;
  week: 1 | 2 | 3 | 4;
  topic: string;
  task: string;
  isMiniProject: boolean;
  deliverable: string;
  estimatedMinutes: string;
}

export interface InterviewQuestion {
  id: string;
  topic: string;
  question: string;
  simpleAnswer: string;
  tip: string;
}

export type BeginnerStageKey =
  | 'Start Here'
  | 'Learn Next'
  | 'Practice'
  | 'Build'
  | 'Prepare';

export interface BeginnerStage {
  id: string;
  stageKey: BeginnerStageKey;
  stageSubtitle: string;
  focusTitle: string;
  englishExplanation: string;
  teluguExplanation: string;
  estimatedTime: string;
  practicalTask: string;
  teluguPracticalTask: string;
}

export interface BeginnerGuide {
  firstThingToLearn: string;
  teluguFirstThingToLearn: string;
  encouragementNote: string;
  teluguEncouragementNote: string;
  stages: BeginnerStage[];
}

export interface JobAnalysisResult {
  roleTitle: string;
  teluguRoleTitle?: string;
  companyOrContext: string;
  experienceLevel: string;
  simpleSummary: string;
  teluguSummary?: string;
  dayToDayWork: string[];
  teluguDayToDayWork?: string[];
  technicalSkills: TechnicalSkill[];
  softSkills: SoftSkill[];
  qualifications: QualificationItem[];
  jargonDecoder: JargonTerm[];
  startHereSkills: PrioritySkill[];
  learningChecklist: ChecklistStep[];
}

export interface SavedAnalysis {
  id: string;
  createdAt: string;
  sourceDescription: string;
  analysis: JobAnalysisResult;
  completedStepIds: string[];
  knownSkillNames?: string[];
  roadmap30Days?: StudyDay[];
  completedDays?: number[];
  interviewQuestions?: InterviewQuestion[];
  practicedQuestionIds?: string[];
  beginnerGuide?: BeginnerGuide;
  completedBeginnerStageIds?: string[];
}
