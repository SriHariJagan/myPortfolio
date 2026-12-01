// ============================================================
//  DSA LESSONS
//  Authored per group and keyed by the syllabus topic:
//    dsa / groupId / slugified-topic-title
//
//  Add a lesson by adding an entry to one of the group files
//  below. Every topic it covers unlocks automatically.
// ============================================================

import { slugify } from "../../learningSyllabus";
import complexityLessons from "./complexity";
import arrayLessons from "./arrays";
import stringLessons from "./strings";
import hashingLessons from "./hashing";
import twoPointerLessons from "./two-pointers";
import linkedListLessons from "./linked-lists";
import stackQueueLessons from "./stacks-queues";
import treeLessons from "./trees";
import heapLessons from "./heaps";
import graphLessons from "./graphs";
import recursionLessons from "./recursion";
import greedyLessons from "./greedy";
import dynamicProgrammingLessons from "./dynamic-programming";
import advancedStructureLessons from "./advanced-structures";

const normalizeDiagram = (diagram) => {
  if (!diagram) return null;

  return {
    title: diagram.title,
    nodes: (diagram.nodes || []).map((node) =>
      Array.isArray(node)
        ? { label: node[0], detail: node[1] }
        : node
    ),
  };
};

const normalizeScenarios = (scenarios = []) =>
  scenarios.map((scenario) =>
    Array.isArray(scenario)
      ? {
          title: scenario[0],
          situation: scenario[1],
          takeaway: scenario[2] || "",
        }
      : scenario
  );

const normalizeExamples = (entry, language) => {
  const list = entry.examples || (entry.example ? [entry.example] : []);

  return list.map((example, index) => ({
    title: example.title || `Example ${index + 1}`,
    language: example.language || language,
    code: example.code || "",
    output: example.output || "",
  }));
};

const normalize = (entry, language) => ({
  prompt: entry.prompt || "",
  summary: entry.summary || "",
  analogy: entry.analogy || "",
  explanation: entry.explanation || [],
  examples: normalizeExamples(entry, language),
  scenarios: normalizeScenarios(entry.scenarios),
  keyPoints: entry.keyPoints || [],
  tip: entry.tip || "",
  diagram: normalizeDiagram(entry.diagram),
});

const groupEntries = (groupId, language, entries) =>
  entries.reduce((map, entry) => {
    map[`dsa/${groupId}/${slugify(entry.topic)}`] = normalize(entry, language);
    return map;
  }, {});

const groups = [
  ["complexity", complexityLessons],
  ["arrays", arrayLessons],
  ["strings", stringLessons],
  ["hashing", hashingLessons],
  ["two-pointers", twoPointerLessons],
  ["linked-lists", linkedListLessons],
  ["stacks-queues", stackQueueLessons],
  ["trees", treeLessons],
  ["heaps", heapLessons],
  ["graphs", graphLessons],
  ["recursion", recursionLessons],
  ["greedy", greedyLessons],
  ["dynamic-programming", dynamicProgrammingLessons],
  ["advanced-structures", advancedStructureLessons],
];

const dsaLessons = groups.reduce(
  (all, [groupId, entries]) => ({
    ...all,
    ...groupEntries(groupId, "javascript", entries),
  }),
  {}
);

export default dsaLessons;
export { dsaLessons };
