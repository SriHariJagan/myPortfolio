// ============================================================
//  LEARNING CONTENT
//  Lessons are keyed by topic key:
//    domainId / groupId / slugified-topic-title
//
//  A topic is unlocked automatically when a lesson exists here.
//  Add or remove entries to publish or lock content — the page
//  derives every count from this map.
//
//  The starter lessons reuse the existing interview answers so
//  the structure is immediately useful while the full syllabus
//  is being written.
// ============================================================

import { subjects } from "./learningData";
import { programmingLessons } from "./learning/programming";
import { dsaLessons } from "./learning/dsa";
import { oopLessons } from "./learning/oop";
import { backendLessons } from "./learning/backend";

const questions = Object.values(subjects).flatMap(
  (subject) => subject.questions
);

const questionById = new Map(questions.map((question) => [question.id, question]));

const lessonFromQuestion = (questionId) => {
  const question = questionById.get(questionId);
  if (!question) return null;

  return {
    prompt: question.question,
    summary: question.oneLiner,
    explanation: question.explanation,
    keyPoints: question.keyPoints,
    tip: question.tip,
    diagram: question.diagram || null,
  };
};

// topic key -> existing question id
const contentMap = {
  "programming/javascript/var-let-and-const": "js-var-let-const",
  "programming/javascript/closures": "js-closures",
  "programming/javascript/event-loop": "js-event-loop",
  "programming/javascript/promise-all-allsettled-race-and-any":
    "js-promise-combinators",
  "programming/javascript/error-handling": "js-async-errors",
  "programming/typescript/interfaces": "ts-interface-type",
  "programming/typescript/generics": "ts-generics",
  "programming/typescript/discriminated-unions": "ts-discriminated-union",
  "frontend/react/lists-and-keys": "react-keys",
  "frontend/react/useeffect": "react-useeffect",
  "frontend/react/react-performance-optimization": "react-performance",
  "backend/express/middleware": "node-middleware",
  "backend/express/rest-api-principles": "node-rest",
  "backend/auth-security/jwt": "node-jwt",
  "databases/advanced/database-normalization": "db-normalisation",
  "databases/advanced/indexes": "db-indexes",
  "databases/advanced/transactions": "db-transactions",
  "databases/advanced/query-performance-tuning": "sd-slow-api",
  "system-design/scaling/vertical-scaling": "sd-scaling",
  "system-design/scaling/caching-layers": "sd-caching",
  "system-design/distributed/idempotency": "sd-idempotency",
};

const starterLessons = Object.fromEntries(
  Object.entries(contentMap)
    .map(([key, questionId]) => [key, lessonFromQuestion(questionId)])
    .filter(([, lesson]) => Boolean(lesson))
);

// Fully authored lessons take precedence over the starter answers.
export const lessons = {
  ...starterLessons,
  ...programmingLessons,
  ...dsaLessons,
  ...oopLessons,
  ...backendLessons,
};

export const getLesson = (topicKey) => lessons[topicKey] || null;

export const lessonCount = Object.keys(lessons).length;
