import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-4-hydrogen";
const REQUEST_TIMEOUT_MS = 45_000;
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 50;
let fallbackRateLimitedUntil = 0;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

interface CachedEntry {
  analysis: Record<string, unknown>;
  expiresAt: number;
}

const analysisCache = new Map<string, CachedEntry>();

function getCacheKey(description: string): string {
  return crypto.createHash("sha256").update(description).digest("hex");
}

function getCachedAnalysis(key: string): Record<string, unknown> | null {
  const entry = analysisCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    analysisCache.delete(key);
    return null;
  }
  return entry.analysis;
}

function setCachedAnalysis(key: string, analysis: Record<string, unknown>): void {
  if (analysisCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = analysisCache.keys().next().value;
    if (oldestKey) analysisCache.delete(oldestKey);
  }
  analysisCache.set(key, {
    analysis,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    roleTitle: {
      type: "string",
      description: "Clean, clear title of the job or internship role.",
    },
    teluguRoleTitle: {
      type: "string",
      description: "Clear, natural Telugu translation or explanation of the role title in Telugu script.",
    },
    companyOrContext: {
      type: "string",
      description: "Company name, team, and work mode if mentioned, or 'Role Overview' if unspecified.",
    },
    experienceLevel: {
      type: "string",
      description: "E.g. 'Internship · Beginner-Friendly', 'Entry-Level · 0-1 Years', or 'Junior Role'.",
    },
    simpleSummary: {
      type: "string",
      description: "A warm, crystal-clear 2-3 sentence explanation of what this role actually is in plain English that any college student can immediately understand, with zero corporate buzzwords.",
    },
    teluguSummary: {
      type: "string",
      description: "A warm, simple, natural Telugu translation (2-3 sentences in Telugu script) explaining what this job actually is so a Telugu-speaking student understands immediately.",
    },
    dayToDayWork: {
      type: "array",
      items: { type: "string" },
      description: "4 to 5 concrete, plain-English bullet points explaining what a student or junior hire will actually do on a typical week.",
    },
    teluguDayToDayWork: {
      type: "array",
      items: { type: "string" },
      description: "4 to 5 clear, everyday Telugu bullet points (in Telugu script) matching the dayToDayWork items.",
    },
    technicalSkills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Concise skill or tool name, e.g., 'React', 'SQL', 'Docker'." },
          category: {
            type: "string",
            enum: ["Language", "Framework & Tool", "Concept & Practice", "Platform & Cloud"],
          },
          importance: {
            type: "string",
            enum: ["Core Required", "Helpful Bonus"],
          },
          difficulty: {
            type: "string",
            enum: ["Beginner-Friendly", "Intermediate"],
            description: "Beginner-Friendly for foundational/entry skills (HTML, CSS, Git, basic SQL, Python basics) and Intermediate for frameworks, cloud infra, or advanced tooling.",
          },
          plainEnglish: {
            type: "string",
            description: "One short sentence explaining what this skill is used for in this specific job.",
          },
        },
        required: ["name", "category", "importance", "difficulty", "plainEnglish"],
      },
      description: "Required and bonus technical skills extracted from the job description.",
    },
    softSkills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Clear soft skill name, e.g., 'Peer Code Reviews & Feedback'." },
          whyItMatters: {
            type: "string",
            description: "Short plain-English explanation of how this soft skill shows up in this role.",
          },
        },
        required: ["name", "whyItMatters"],
      },
      description: "3 to 5 key soft skills expected in the role.",
    },
    qualifications: {
      type: "array",
      items: {
        type: "object",
        properties: {
          requirement: { type: "string", description: "Clear statement of degree, coursework, projects, or eligibility requirement." },
          type: {
            type: "string",
            enum: ["Education", "Experience", "Portfolio & Proof", "Eligibility"],
          },
        },
        required: ["requirement", "type"],
      },
      description: "Education, experience, portfolio, or eligibility qualifications extracted from the posting.",
    },
    jargonDecoder: {
      type: "array",
      items: {
        type: "object",
        properties: {
          jargon: { type: "string", description: "Buzzword, acronym, or intimidating phrase from the posting." },
          plainMeaning: { type: "string", description: "Simple, student-friendly explanation in 1 short sentence." },
          teluguMeaning: { type: "string", description: "Simple 1-sentence explanation in Telugu script." },
        },
        required: ["jargon", "plainMeaning", "teluguMeaning"],
      },
      description: "3 to 5 intimidating terms or acronyms from the description translated into plain English and Telugu.",
    },
    startHereSkills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          skill: { type: "string", description: "Name of a foundational skill the student should learn first." },
          order: { type: "integer", description: "Priority order starting at 1." },
          reasonToStartHere: {
            type: "string",
            description: "Clear explanation of why learning this first unlocks the rest of the job requirements.",
          },
          estimatedTime: {
            type: "string",
            description: "Realistic beginner time estimate, e.g., '1–2 weeks', '3–5 days'.",
          },
        },
        required: ["skill", "order", "reasonToStartHere", "estimatedTime"],
      },
      description: "Top 3 foundational skills the student should learn first, ordered 1, 2, 3.",
    },
    learningChecklist: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string", description: "Unique short slug ID like 'step-1', 'step-2'." },
          phase: {
            type: "string",
            enum: ["Phase 1: Foundations", "Phase 2: Core Tools", "Phase 3: Portfolio & Practice"],
          },
          title: { type: "string", description: "Short actionable checklist title." },
          actionTask: {
            type: "string",
            description: "Concrete beginner-friendly learning task or mini-exercise to complete.",
          },
          estimatedHours: {
            type: "string",
            description: "Realistic effort estimate, e.g., '4–6 hours', '1 weekend'.",
          },
          outcome: {
            type: "string",
            description: "What the student will be able to show or do after completing this step.",
          },
        },
        required: ["id", "phase", "title", "actionTask", "estimatedHours", "outcome"],
      },
      description: "6 to 9 structured, beginner-friendly checklist steps ordered progressively across Phase 1, Phase 2, and Phase 3.",
    },
  },
  required: [
    "roleTitle",
    "teluguRoleTitle",
    "companyOrContext",
    "experienceLevel",
    "simpleSummary",
    "teluguSummary",
    "dayToDayWork",
    "teluguDayToDayWork",
    "technicalSkills",
    "softSkills",
    "qualifications",
    "jargonDecoder",
    "startHereSkills",
    "learningChecklist",
  ],
};

const ROADMAP_SCHEMA = {
  type: "object",
  properties: {
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          day: { type: "integer", description: "Day number from 1 to 30." },
          week: { type: "integer", description: "Week number 1, 2, 3, or 4." },
          topic: { type: "string", description: "Focused daily learning topic." },
          task: { type: "string", description: "Concrete hands-on task or exercise for that day." },
          isMiniProject: { type: "boolean", description: "True if this day is a mini-project day (e.g., end of each week: Days 7, 14, 21, 28-30)." },
          deliverable: { type: "string", description: "Small tangible output from completing the day." },
          estimatedMinutes: { type: "string", description: "E.g. '45–60 min' or '90 min'." },
        },
        required: ["day", "week", "topic", "task", "isMiniProject", "deliverable", "estimatedMinutes"],
      },
      description: "Exactly 30 study days numbered 1 to 30 across Weeks 1-4.",
    },
  },
  required: ["days"],
};

const INTERVIEW_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string", description: "Unique ID like 'q-1' through 'q-10'." },
          topic: { type: "string", description: "Skill or area this question tests, e.g., 'React State', 'SQL Joins', 'Teamwork'." },
          question: { type: "string", description: "Clear, realistic beginner-level interview question for this role." },
          simpleAnswer: { type: "string", description: "Easy-to-understand 2-3 sentence answer a student can learn and explain naturally in an interview." },
          tip: { type: "string", description: "One short practical tip for answering confidently." },
        },
        required: ["id", "topic", "question", "simpleAnswer", "tip"],
      },
      description: "Exactly 10 relevant beginner-friendly interview questions with simple answers.",
    },
  },
  required: ["questions"],
};

const BEGINNER_GUIDE_SCHEMA = {
  type: "object",
  properties: {
    firstThingToLearn: {
      type: "string",
      description: "Plain-English explanation (2 sentences) telling a complete beginner with little or no prior knowledge exactly what to learn first and why.",
    },
    teluguFirstThingToLearn: {
      type: "string",
      description: "Natural Telugu explanation (2 sentences in Telugu script) telling a complete beginner what to learn first and why.",
    },
    encouragementNote: {
      type: "string",
      description: "Short reassuring 1-sentence note reminding the student they don't need to know everything on day one.",
    },
    teluguEncouragementNote: {
      type: "string",
      description: "Short reassuring 1-sentence note in Telugu script.",
    },
    stages: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string", description: "Unique ID like 'stage-1' through 'stage-5'." },
          stageKey: {
            type: "string",
            enum: ["Start Here", "Learn Next", "Practice", "Build", "Prepare"],
          },
          stageSubtitle: {
            type: "string",
            description: "Matches the stage: 'Basic concepts', 'Required technical skills', 'Small coding exercises', 'Beginner-friendly mini projects', or 'Interview preparation'.",
          },
          focusTitle: {
            type: "string",
            description: "Specific beginner focus title tailored to this job role.",
          },
          englishExplanation: {
            type: "string",
            description: "Simple 2-3 sentence English explanation assuming zero prior experience.",
          },
          teluguExplanation: {
            type: "string",
            description: "Simple 2-3 sentence Telugu explanation (in Telugu script) assuming zero prior experience.",
          },
          estimatedTime: {
            type: "string",
            description: "Realistic beginner time estimate, e.g., '3–5 days', '1–2 weeks'.",
          },
          practicalTask: {
            type: "string",
            description: "One concrete, beginner-friendly practical task in plain English.",
          },
          teluguPracticalTask: {
            type: "string",
            description: "Same concrete practical task explained simply in Telugu script.",
          },
        },
        required: [
          "id",
          "stageKey",
          "stageSubtitle",
          "focusTitle",
          "englishExplanation",
          "teluguExplanation",
          "estimatedTime",
          "practicalTask",
          "teluguPracticalTask",
        ],
      },
      description: "Exactly 5 ordered stages: Start Here, Learn Next, Practice, Build, Prepare.",
    },
  },
  required: [
    "firstThingToLearn",
    "teluguFirstThingToLearn",
    "encouragementNote",
    "teluguEncouragementNote",
    "stages",
  ],
};

const SYSTEM_INSTRUCTION = `You are a friendly, clear-headed university career mentor helping college students understand confusing job and internship descriptions.
Your job is to translate corporate jargon and dense bullet lists into honest, encouraging, plain English and natural conversational Telugu (తెలుగు).
Rules:
1. Be accurate to the provided job description. Never invent requirements that are not supported by the text, though you should clarify standard beginner prerequisites when explaining what to learn first.
2. Write English explanations in simple everyday words, and write Telugu fields in clear, natural Telugu script that college students can easily read (keep technical names like React, SQL, Git in English/transliterated where natural).
3. Mark foundational entry skills as "Beginner-Friendly" and framework/advanced skills as "Intermediate".
4. Order "startHereSkills" strictly 1, 2, 3 from the most foundational prerequisite upward.
5. Make "learningChecklist" concrete and actionable for a beginner student with unique ids like "step-1", "step-2".`;

interface ClassifiedError {
  httpStatus: number;
  clientMessage: string;
  isAuthError: boolean;
  isRateLimit: boolean;
  isTransient: boolean;
}

function classifyGeminiError(error: unknown): ClassifiedError {
  const errObj = error as { status?: number; code?: number; message?: string };
  const rawMessage = typeof errObj?.message === "string" ? errObj.message : "";
  const upperMsg = rawMessage.toUpperCase();
  const status = errObj?.status ?? errObj?.code;

  if (
    status === 401 ||
    status === 403 ||
    upperMsg.includes("API_KEY_INVALID") ||
    upperMsg.includes("PERMISSION_DENIED") ||
    upperMsg.includes("API KEY NOT VALID")
  ) {
    return {
      httpStatus: 403,
      clientMessage:
        "Your Gemini API key could not be authenticated. Please check or update GEMINI_API_KEY in Settings > Secrets.",
      isAuthError: true,
      isRateLimit: false,
      isTransient: false,
    };
  }

  if (
    status === 429 ||
    upperMsg.includes("RESOURCE_EXHAUSTED") ||
    upperMsg.includes("RATE LIMIT") ||
    upperMsg.includes("QUOTA")
  ) {
    return {
      httpStatus: 429,
      clientMessage:
        "Gemini API rate limit reached for now. Please wait a minute and try again, or verify your quota in Settings > Secrets.",
      isAuthError: false,
      isRateLimit: true,
      isTransient: false,
    };
  }

  if (status === 400 || upperMsg.includes("INVALID_ARGUMENT")) {
    return {
      httpStatus: 400,
      clientMessage:
        "The job description could not be processed as formatted. Please check the text and try again.",
      isAuthError: false,
      isRateLimit: false,
      isTransient: false,
    };
  }

  if (status === 504 || upperMsg.includes("TIMED OUT")) {
    return {
      httpStatus: 504,
      clientMessage:
        "The AI request timed out before finishing. Please click Try Again.",
      isAuthError: false,
      isRateLimit: false,
      isTransient: true,
    };
  }

  if (status === 404 || upperMsg.includes("NOT_FOUND")) {
    return {
      httpStatus: 502,
      clientMessage:
        "The configured Gemini model could not be reached. Please try again in a moment.",
      isAuthError: false,
      isRateLimit: false,
      isTransient: true,
    };
  }

  return {
    httpStatus: 503,
    clientMessage:
      "The AI analysis service is temporarily busy. Please try again in a few seconds.",
    isAuthError: false,
    isRateLimit: false,
    isTransient: true,
  };
}

function parseJsonClean(rawText: string | undefined): Record<string, unknown> {
  const cleaned = (rawText ?? "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) {
    throw new Error("Empty response received from Gemini API.");
  }

  return JSON.parse(cleaned) as Record<string, unknown>;
}

async function runStructuredInteraction(
  model: string,
  systemInstruction: string,
  input: string,
  schema: Record<string, unknown>,
  validate: (parsed: Record<string, unknown>) => boolean,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Record<string, unknown>> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      const timeoutErr = new Error("Request to Gemini API timed out.");
      (timeoutErr as { status?: number }).status = 504;
      reject(timeoutErr);
    }, timeoutMs);
  });

  const generationConfig =
    model === "gemini-3.5-flash-lite"
      ? { thinking_level: "minimal" as const }
      : { thinking_level: "low" as const };

  const interactionPromise = ai.interactions.create({
    model,
    system_instruction: systemInstruction,
    input,
    generation_config: generationConfig,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
    store: false,
  });

  const interaction = await Promise.race([interactionPromise, timeoutPromise]);
  const parsed = parseJsonClean(interaction.output_text);
  if (!validate(parsed)) {
    throw new Error("Incomplete structured response returned by Gemini API.");
  }
  return parsed;
}

async function executeWithModelFallback(
  systemInstruction: string,
  input: string,
  schema: Record<string, unknown>,
  validate: (parsed: Record<string, unknown>) => boolean,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Record<string, unknown>> {
  const modelsToTry =
    Date.now() < fallbackRateLimitedUntil ? [PRIMARY_MODEL] : [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError: unknown;

  for (let mIndex = 0; mIndex < modelsToTry.length; mIndex++) {
    const model = modelsToTry[mIndex];
    const maxAttemptsForModel = model === PRIMARY_MODEL ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttemptsForModel; attempt++) {
      try {
        return await runStructuredInteraction(model, systemInstruction, input, schema, validate, timeoutMs);
      } catch (error: unknown) {
        lastError = error;
        const classified = classifyGeminiError(error);
        const status = (error as { status?: number })?.status;

        if (classified.isAuthError || classified.httpStatus === 400) {
          throw error;
        }

        if (classified.isRateLimit) {
          if (model === FALLBACK_MODEL) {
            fallbackRateLimitedUntil = Date.now() + 5 * 60 * 1000;
          }
          break;
        }

        if (status === 504) {
          break;
        }

        if (attempt < maxAttemptsForModel) {
          await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        }
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, model: PRIMARY_MODEL });
  });

  app.post("/api/analyze", async (req, res) => {
    const rawDescription = typeof req.body?.description === "string" ? req.body.description.trim() : "";

    if (rawDescription.length < 30) {
      res.status(400).json({
        error: "Please paste a fuller job or internship description (at least 30 characters) so we can identify the role and skills accurately.",
      });
      return;
    }

    if (rawDescription.length > 15000) {
      res.status(400).json({
        error: "The description is over 15,000 characters. Please trim any unrelated company boilerplate and try again.",
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const cacheKey = getCacheKey(`analyze:${rawDescription}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) {
      res.json({ analysis: cached, cached: true });
      return;
    }

    try {
      const result = await executeWithModelFallback(
        SYSTEM_INSTRUCTION,
        `Analyze this job or internship description and produce the simplified English and Telugu role breakdown, skill gap data, starter recommendations, and beginner learning checklist:\n\n---\n${rawDescription}\n---`,
        ANALYSIS_SCHEMA,
        (parsed) =>
          typeof parsed.roleTitle === "string" &&
          typeof parsed.simpleSummary === "string" &&
          Array.isArray(parsed.technicalSkills) &&
          Array.isArray(parsed.learningChecklist)
      );
      setCachedAnalysis(cacheKey, result);
      res.json({ analysis: result });
    } catch (error: unknown) {
      const classified = classifyGeminiError(error);
      const safeLogMessage =
        error instanceof Error ? error.message.replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]") : "Unknown error";
      console.error(`Gemini analysis failed (${classified.httpStatus}): ${safeLogMessage}`);

      res.status(classified.httpStatus).json({
        error: classified.clientMessage,
      });
    }
  });

  app.post("/api/roadmap", async (req, res) => {
    const roleTitle = typeof req.body?.roleTitle === "string" ? req.body.roleTitle.trim() : "";
    const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
    const skills = Array.isArray(req.body?.skills) ? req.body.skills.slice(0, 15).join(", ") : "";

    if (!roleTitle || description.length < 20) {
      res.status(400).json({ error: "Role information is required to generate a 30-day learning roadmap." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const cacheKey = getCacheKey(`roadmap:${roleTitle}:${skills}:${description}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) {
      res.json({ days: cached.days, cached: true });
      return;
    }

    try {
      const result = await executeWithModelFallback(
        `You are a practical student study planner. Build a concise, beginner-friendly 30-day study plan (days 1 to 30, weeks 1 to 4) strictly tailored ONLY to the provided Role Title, Key Skills, and Job Description. Do NOT include unrelated technologies outside the job description.
Week 1 covers foundations, Week 2 covers core tools, Week 3 covers applied practice, and Week 4 covers projects & interview prep. Include 4 to 5 mini-project days (isMiniProject: true, such as Days 7, 14, 21, 28, 30).
Keep every day compact: topic (3–6 words), task (1 short sentence), deliverable (3–6 words), estimatedMinutes ('45–60 min' or '90 min').`,
        `Role: ${roleTitle}\nKey Skills: ${skills}\nJob Description:\n${description.slice(0, 8000)}`,
        ROADMAP_SCHEMA,
        (parsed) => Array.isArray(parsed.days) && parsed.days.length >= 20,
        65_000
      );
      setCachedAnalysis(cacheKey, result);
      res.json({ days: result.days });
    } catch (error: unknown) {
      const classified = classifyGeminiError(error);
      const safeLogMessage =
        error instanceof Error ? error.message.replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]") : "Unknown error";
      console.error(`Gemini roadmap failed (${classified.httpStatus}): ${safeLogMessage}`);
      res.status(classified.httpStatus).json({ error: classified.clientMessage });
    }
  });

  app.post("/api/interview", async (req, res) => {
    const roleTitle = typeof req.body?.roleTitle === "string" ? req.body.roleTitle.trim() : "";
    const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
    const skills = Array.isArray(req.body?.skills) ? req.body.skills.slice(0, 20).join(", ") : "";

    if (!roleTitle || description.length < 20) {
      res.status(400).json({ error: "Role information is required to generate interview questions." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const cacheKey = getCacheKey(`interview:${roleTitle}:${skills}:${description}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) {
      res.json({ questions: cached.questions, cached: true });
      return;
    }

    try {
      const result = await executeWithModelFallback(
        `You are an encouraging technical and career interview coach for college students applying to internships and junior roles. Generate exactly 10 concise beginner-friendly interview questions strictly tailored ONLY to the target Role Title, Key Skills, and Job Description provided below.
CRITICAL RULE: Only test technologies and concepts that belong to this specific job description. Never include unrelated technologies (for example, do not include Python or SQL questions for a Frontend Developer role unless Python or SQL is explicitly mentioned in the job description).
Include 8 role-specific technical/tool questions and 2 practical behavioral/teamwork questions. Keep each simpleAnswer to 2 short sentences and tip to 1 short sentence.`,
        `Role: ${roleTitle}\nKey Skills: ${skills}\nJob Description:\n${description.slice(0, 8000)}`,
        INTERVIEW_SCHEMA,
        (parsed) => Array.isArray(parsed.questions) && parsed.questions.length >= 5,
        45_000
      );
      setCachedAnalysis(cacheKey, result);
      res.json({ questions: result.questions });
    } catch (error: unknown) {
      const classified = classifyGeminiError(error);
      const safeLogMessage =
        error instanceof Error ? error.message.replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]") : "Unknown error";
      console.error(`Gemini interview prep failed (${classified.httpStatus}): ${safeLogMessage}`);
      res.status(classified.httpStatus).json({ error: classified.clientMessage });
    }
  });

  app.post("/api/beginner-guide", async (req, res) => {
    const roleTitle = typeof req.body?.roleTitle === "string" ? req.body.roleTitle.trim() : "";
    const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
    const skills = Array.isArray(req.body?.skills) ? req.body.skills.slice(0, 20).join(", ") : "";

    if (!roleTitle || description.length < 20) {
      res.status(400).json({
        error: "Role information is required to generate your beginner learning path.",
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const cacheKey = getCacheKey(`beginner:${roleTitle}:${skills}:${description}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) {
      res.json({ guide: cached, cached: true });
      return;
    }

    try {
      const result = await executeWithModelFallback(
        `You are a patient, encouraging mentor guiding a college student who has little or no prior technical knowledge. Explain where they should start from absolute zero strictly for this specific Role Title, Key Skills, and Job Description, using both simple everyday English and natural conversational Telugu (తెలుగు script). Do NOT introduce unrelated stacks not relevant to the job description.
Structure the learning path into EXACTLY 5 stages in this exact order:
1. stageKey: "Start Here" (stageSubtitle: "Basic concepts")
2. stageKey: "Learn Next" (stageSubtitle: "Required technical skills")
3. stageKey: "Practice" (stageSubtitle: "Small coding exercises")
4. stageKey: "Build" (stageSubtitle: "Beginner-friendly mini projects")
5. stageKey: "Prepare" (stageSubtitle: "Interview preparation")
Give every stage a concrete practical task, realistic beginner time estimate, and simple English + Telugu explanations.`,
        `Target Role: ${roleTitle}\nMentioned Skills: ${skills}\nJob Description:\n${description.slice(0, 8000)}`,
        BEGINNER_GUIDE_SCHEMA,
        (parsed) =>
          typeof parsed.firstThingToLearn === "string" &&
          Array.isArray(parsed.stages) &&
          parsed.stages.length === 5,
        45_000
      );
      setCachedAnalysis(cacheKey, result);
      res.json({ guide: result });
    } catch (error: unknown) {
      const classified = classifyGeminiError(error);
      const safeLogMessage =
        error instanceof Error ? error.message.replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]") : "Unknown error";
      console.error(`Gemini beginner guide failed (${classified.httpStatus}): ${safeLogMessage}`);
      res.status(classified.httpStatus).json({ error: classified.clientMessage });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build artifacts not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RoleDecode server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
